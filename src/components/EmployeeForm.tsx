import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Button,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormLabel,
  Backdrop,
  CircularProgress,
} from "@mui/material";
import type { EmployeeFormData, Cafe } from "../types";
import { api } from "../services/api";
import ReusableTextField from "./ReusableTextField";

const EmployeeForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const [formData, setFormData] = useState<EmployeeFormData>({
    name: "",
    emailAddress: "",
    phoneNumber: "",
    gender: "Male",
    cafeId: "",
    startDate: new Date().toISOString().split("T")[0], // Default to today
  });
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<
    Partial<Record<keyof EmployeeFormData, string>>
  >({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    try {
      fetchCafes();
      if (isEdit) {
        fetchEmployee();
      }
    } catch (error) {
      console.error("Error in useEffect:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const fetchCafes = async () => {
    try {
      const data = await api.getCafes();
      setCafes(data);
    } catch (error) {
      console.error("Error fetching cafes:", error);
    }
  };

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      const employee = await api.getEmployee(id!);
      setFormData({
        name: employee.name,
        emailAddress: employee.emailAddress,
        phoneNumber: employee.phoneNumber,
        gender: employee.gender,
        cafeId: employee.cafeId || "",
        startDate: employee.startDate || new Date().toISOString().split("T")[0],
      });
    } catch (error) {
      console.error("Error fetching employee:", error);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof EmployeeFormData, string>> = {};

    if (formData.name.length < 6 || formData.name.length > 10) {
      newErrors.name = "Name must be between 6 and 10 characters";
    }

    if (!formData.emailAddress.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      newErrors.emailAddress = "Please enter a valid email address";
    }

    if (!formData.phoneNumber.match(/^[89]\d{7}$/)) {
      newErrors.phoneNumber =
        "Please enter a valid Singapore phone number (8 digits starting with 8 or 9)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof EmployeeFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      const submitData = new FormData();
      submitData.append("name", formData.name);
      submitData.append("emailAddress", formData.emailAddress);
      submitData.append("phoneNumber", formData.phoneNumber);
      submitData.append("gender", formData.gender);

      const submitSubData = new FormData();
      submitSubData.append("cafeId", formData.cafeId || "");
      submitSubData.append(
        "startDate",
        new Date(formData.startDate!).toISOString()
      );

      if (isEdit) {
        await api.updateEmployee(id!, submitData);
        if (formData.cafeId) {
          await api.assignCafeToEmployee(id!, submitSubData);
        } else {
          await api.unassignCafeFromEmployee(id!);
        }
      } else {
        const newEmployee = await api.createEmployee(submitData);
        if (formData.cafeId) {
          await api.assignCafeToEmployee(newEmployee.id, submitSubData);
        }
      }

      setHasUnsavedChanges(false);
      navigate("/employees");
    } catch (error) {
      console.error("Error saving employee:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/employees");
  };

  return (
    <>
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ maxWidth: 600, margin: "auto" }}
      >
        <ReusableTextField
          label="Name"
          value={formData.name}
          onChange={(value) => handleInputChange("name", value)}
          error={!!errors.name}
          helperText={errors.name}
          required
        />

        <ReusableTextField
          label="Email Address"
          value={formData.emailAddress}
          onChange={(value) => handleInputChange("emailAddress", value)}
          error={!!errors.emailAddress}
          helperText={errors.emailAddress}
          required
        />

        <ReusableTextField
          label="Phone Number"
          value={formData.phoneNumber}
          onChange={(value) => handleInputChange("phoneNumber", value)}
          error={!!errors.phoneNumber}
          helperText={errors.phoneNumber}
          required
        />

        <FormControl component="fieldset" fullWidth margin="normal">
          <FormLabel component="legend">Gender</FormLabel>
          <RadioGroup
            value={formData.gender}
            onChange={(e) =>
              handleInputChange(
                "gender",
                e.target.value as "Male" | "Female" | "Other"
              )
            }
            row
          >
            <FormControlLabel value="Male" control={<Radio />} label="Male" />
            <FormControlLabel
              value="Female"
              control={<Radio />}
              label="Female"
            />
            <FormControlLabel value="Other" control={<Radio />} label="Other" />
          </RadioGroup>
        </FormControl>

        <FormControl fullWidth margin="normal">
          <InputLabel>Assigned Café</InputLabel>
          <Select
            value={formData.cafeId}
            onChange={(e) =>
              handleInputChange("cafeId", e.target.value as string)
            }
            label="Assigned Café"
          >
            <MenuItem value="">None</MenuItem>
            {cafes.map((cafe) => (
              <MenuItem key={cafe.id} value={cafe.id}>
                {cafe.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {formData.cafeId && (
          <ReusableTextField
            label="Start Date"
            type="date"
            value={formData.startDate}
            onChange={(value) => handleInputChange("startDate", value)}
            InputLabelProps={{ shrink: true }}
          />
        )}

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 2,
          }}
        >
          <Button type="button" onClick={handleCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="primary">
            Submit
          </Button>
        </Box>
      </Box>
    </>
  );
};

export default EmployeeForm;
