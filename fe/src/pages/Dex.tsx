import React, { useCallback, useMemo, useState } from "react";
import Input from "../components/Input";
import Button from "../components/Button";
import {
  WalletDisconnectButton,
  WalletModalProvider,
  WalletMultiButton,
} from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";
import { useConnection } from "@solana/wallet-adapter-react";
import { useWallet } from "@solana/wallet-adapter-react";
import { VersionedTransaction } from "@solana/web3.js";

function Dex() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();

  const [inputMint, setInputMint] = useState<string>(
    // WSOL mint by default
    "So11111111111111111111111111111111111111112"
  );
  const [outputMint, setOutputMint] = useState<string>(
    // USDC devnet token (example: Circle devnet)
    "EaG1sBD9G9i1Smxj2kdL8PFK1tNwxHcGJQ9cCDa4e9gX"
  );
  const [amount, setAmount] = useState<string>("0.01");
  const [quote, setQuote] = useState<any>();
  const [gettingQuote, setGettingQuote] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const [txSig, setTxSig] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();

  const amountInSmallestUnits = useMemo(() => {
    // heuristic: if input is WSOL, decimals=9 else try 6 (USDC etc.). For production, fetch decimals from chain.
    const decimals =
      inputMint === "So11111111111111111111111111111111111111112" ? 9 : 6;
    const num = Number(amount || 0);
    return Math.round(num * Math.pow(10, decimals));
  }, [amount, inputMint]);

  const getQuote = useCallback(async () => {
    try {
      setError(undefined);
      setTxSig(undefined);
      setGettingQuote(true);
      const url = new URL("https://quote-api.jup.ag/v6/quote");
      url.searchParams.set("inputMint", inputMint);
      url.searchParams.set("outputMint", outputMint);
      url.searchParams.set("amount", String(amountInSmallestUnits));
      url.searchParams.set("slippageBps", "50"); // 0.5%
      url.searchParams.set("restrictIntermediateTokens", "false");
      url.searchParams.set("onlyDirectRoutes", "false");
      url.searchParams.set("platformFeeBps", "0");
      url.searchParams.set("asLegacyTransaction", "false");
      url.searchParams.set("cluster", "devnet");

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error(`Quote failed: ${res.status}`);
      const data = await res.json();
      setQuote(data?.["routePlan"] ? data : undefined);
    } catch (e: any) {
      setQuote(undefined);
      setError(e?.message || "Failed to get quote");
    } finally {
      setGettingQuote(false);
    }
  }, [inputMint, outputMint, amountInSmallestUnits]);

  const doSwap = useCallback(async () => {
    if (!connected || !publicKey) {
      setError("Connect wallet first");
      return;
    }
    if (!quote) {
      setError("No quote to swap");
      return;
    }
    try {
      setError(undefined);
      setSwapping(true);
      const res = await fetch("https://quote-api.jup.ag/v6/swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quoteResponse: quote,
          userPublicKey: publicKey.toBase58(),
          wrapAndUnwrapSol: true,
          asLegacyTransaction: false,
          dynamicComputeUnitLimit: true,
          prioritizationFeeLamports: null,
          cluster: "devnet",
        }),
      });
      if (!res.ok) throw new Error(`Swap build failed: ${res.status}`);
      const { swapTransaction } = await res.json();
      const txBytes = Buffer.from(swapTransaction, "base64");
      const versionedTx = VersionedTransaction.deserialize(txBytes);
      const signature = await sendTransaction(versionedTx, connection, {
        skipPreflight: false,
      });
      setTxSig(signature);
    } catch (e: any) {
      setError(e?.message || "Swap failed");
    } finally {
      setSwapping(false);
    }
  }, [connected, publicKey, quote, sendTransaction, connection]);

  return (
    <div className=" w-full h-screen flex flex-col  items-center">
      <div className=" m-6 p-3 flex gap-3   ">
        <div>
          <WalletMultiButton />
        </div>
        <div>
          <WalletDisconnectButton />
        </div>
      </div>
      <div>
        <label htmlFor=""> Token to Swap (input mint)</label>
        <Input
          value={inputMint}
          onChange={(e) => setInputMint(e.target.value)}
          placeholder="Input token mint address"
        />
      </div>
      <div>
        <label htmlFor=""> Token to Redeem (output mint)</label>
        <Input
          value={outputMint}
          onChange={(e) => setOutputMint(e.target.value)}
          placeholder="Output token mint address"
        />
      </div>
      <div>
        <label htmlFor=""> Amount</label>
        <Input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount in UI units (e.g. 0.01)"
        />
      </div>
      <div className="w-full  flex flex-col items-center gap-4">
        <Button
          onClick={getQuote}
          placeholder={gettingQuote ? "Getting quote..." : "Get Quote"}
        />
        {quote && (
          <div className="text-center">
            <p>
              Quote out amount (smallest units): {quote.outAmount} | Price
              impact: {quote.priceImpactPct}
            </p>
            <div className="flex justify-center">
              <Button
                onClick={doSwap}
                placeholder={swapping ? "Swapping..." : "Swap"}
              />
            </div>
          </div>
        )}
        {txSig && (
          <a
            className="underline"
            href={`https://explorer.solana.com/tx/${txSig}?cluster=devnet`}
            target="_blank"
            rel="noreferrer"
          >
            View transaction
          </a>
        )}
        {error && <p className="text-red-400">{error}</p>}
      </div>
    </div>
  );
}

export default Dex;
