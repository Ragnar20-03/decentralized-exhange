import React, { useState } from "react";
import Input from "../components/Input";
import Button from "../components/Button";
import {
  WalletDisconnectButton,
  WalletModalProvider,
  WalletMultiButton,
} from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";

function Dex() {
  const [showSwap, setShowSwap] = useState(false);
  const [quote, setQuote] = useState<any>();

  const onQuoteClickHandler = () => {
    console.log("GetQuote Clicked !");
    setShowSwap(!showSwap);
  };

  const onSwapHandler = () => {
    console.log("Swap Clicked !");
    setShowSwap(!showSwap);
  };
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
        <label htmlFor=""> Token to Swap</label> <Input />
      </div>
      <div>
        <label htmlFor=""> Token to Reedem</label> <Input />
      </div>
      <div className="w-full  flex justify-center">
        {showSwap ? (
          <Button onClick={onQuoteClickHandler} placeholder="get Quote" />
        ) : (
          <div>
            <p>Quote is : </p>
            <Button onClick={onSwapHandler} placeholder="Swap" />
          </div>
        )}
      </div>
    </div>
  );
}

export default Dex;
