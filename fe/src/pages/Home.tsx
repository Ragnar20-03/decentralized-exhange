import React from "react";
import Nav from "../components/Nav";
import Dex from "./Dex";

function Home() {
  return (
    <div className=" w-full flex justify-center flex-col items-center p-3 m-3">
      <div className=" header ">Decentralized Exchange</div>
      {/* <div className=" w-full flex items-center justify-center">
        <Nav />
      </div> */}
      <div>
        <Dex />
      </div>
    </div>
  );
}

export default Home;
