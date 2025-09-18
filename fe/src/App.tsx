import React from "react";
import Home from "./pages/Home";
import {
  ConnectionProvider,
  WalletProvider,
} from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";

function App() {
  return (
    <div className=" flex  justify-center w-full bg-black text-white font-mono p-3 m-3">
      <ConnectionProvider endpoint="https://api.devnet.solana.com.">
        <WalletProvider wallets={[]}>
          <WalletModalProvider>
            <Home />
          </WalletModalProvider>
        </WalletProvider>
      </ConnectionProvider>
    </div>
  );
}

export default App;
