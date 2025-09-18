import React from "react";

type Props = {
  value: string | number | undefined;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
};

function Input({ value, onChange, placeholder, type = "text", disabled }: Props) {
  return (
    <input
      type={type}
      value={value as any}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className=" border-2 border-white rounded-3xl p-3 m-3 "
    />
  );
}

export default Input;
