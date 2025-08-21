import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Button,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Backdrop,
  CircularProgress,
} from "@mui/material";
import type { CafeFormData } from "../types";
import { api } from "../services/api";
import ReusableTextField from "./ReusableTextField";

const CafeForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const [formData, setFormData] = useState<CafeFormData>({
    name: "",
    description: "",
    logo: null,
    location: "",
  });
  const [errors, setErrors] = useState<
    Partial<Record<keyof CafeFormData, string>>
  >({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isEdit) {
      fetchCafe();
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

  const fetchCafe = async () => {
    try {
      const cafe = await api.getCafe(id!);
      setFormData({
        name: cafe.name,
        description: cafe.description,
        logo: cafe.logo,
        location: cafe.location,
      });
    } catch (error) {
      console.error("Error fetching cafe:", error);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CafeFormData, string>> = {};

    if (formData.name.length < 6 || formData.name.length > 10) {
      newErrors.name = "Name must be between 6 and 10 characters";
    }

    if (formData.description.length > 256) {
      newErrors.description = "Description cannot exceed 256 characters";
    }

    if (!formData.location) {
      newErrors.location = "Location is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof CafeFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file && file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        logo: "File size must be less than 2MB",
      }));
      return;
    }
    setFormData((prev) => ({ ...prev, logo: file }));
    setHasUnsavedChanges(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      const submitData = new FormData();
      submitData.append("name", formData.name);
      submitData.append("description", formData.description);
      submitData.append("location", formData.location);
      if (formData.logo instanceof File) {
        submitData.append("logo", formData.logo);
      }

      if (isEdit) {
        await api.updateCafe(id!, submitData);
      } else {
        await api.createCafe(submitData);
      }

      setHasUnsavedChanges(false);
      navigate("/cafes");
    } catch (error) {
      console.error("Error saving cafe:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/cafes");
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
          label="Description"
          value={formData.description}
          onChange={(value) => handleInputChange("description", value)}
          error={!!errors.description}
          helperText={errors.description}
          multiline
          rows={4}
        />

        <FormControl fullWidth margin="normal">
          <InputLabel>Location</InputLabel>
          <Select
            value={formData.location}
            onChange={(e) =>
              handleInputChange("location", e.target.value as string)
            }
            label="Location"
            error={!!errors.location}
          >
            <MenuItem value="Central">Central</MenuItem>
            <MenuItem value="East">East</MenuItem>
            <MenuItem value="West">West</MenuItem>
            <MenuItem value="North">North</MenuItem>
            <MenuItem value="South">South</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth margin="normal">
          <input
            accept="image/*"
            id="logo-upload"
            type="file"
            onChange={handleFileChange}
          />
          {errors.logo && (
            <span style={{ color: "red", fontSize: "0.75rem" }}>
              {errors.logo}
            </span>
          )}
          {formData.logo && typeof formData.logo === "string" && (
            <img
              src={formData.logo}
              alt="Logo"
              style={{ width: 100, height: 100, marginTop: 10 }}
            />
          )}
        </FormControl>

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

export default CafeForm;
