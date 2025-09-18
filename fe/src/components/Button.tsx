import React from "react";

// Define props type properly
interface ButtonProps {
  placeholder: string;
  onClick?: () => void; // optional click handler
}

function Button({ placeholder, onClick }: ButtonProps) {
  return (
    <button
      className="rounded-2xl bg-teal-500 m-3 p-3 text-white hover:bg-teal-600 transition"
      onClick={onClick} // attach the handler here
    >
      {placeholder}
    </button>
  );
}

export default Button;
