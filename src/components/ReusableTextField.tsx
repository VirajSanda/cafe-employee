import React from "react";
import { TextField, type TextFieldProps } from "@mui/material";

interface ReusableTextFieldProps extends Omit<TextFieldProps, "onChange"> {
  onChange: (value: string) => void;
}

const ReusableTextField: React.FC<ReusableTextFieldProps> = ({
  onChange,
  ...props
}) => {
  return (
    <TextField
      {...props}
      onChange={(e) => onChange(e.target.value)}
      fullWidth
      margin="normal"
    />
  );
};

export default ReusableTextField;
