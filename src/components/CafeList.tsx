import React, { useState, useEffect } from "react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import {
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Avatar,
  Box,
  Backdrop,
  CircularProgress,
} from "@mui/material";
import { Link } from "react-router-dom";
import type { Cafe } from "../types";
import { api } from "../services/api";

const LogoRenderer = (params: ICellRendererParams) => {
  const [imgError, setImgError] = useState(false);

  const handleImageError = () => {
    setImgError(true);
  };

  if (!params.value || imgError) {
    return (
      <Avatar
        sx={{
          width: 50,
          height: 50,
          bgcolor: "grey.300",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        No Logo
      </Avatar>
    );
  }

  return (
    <Box
      sx={{
        width: 50,
        height: 50,
        overflow: "visible",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Box
        component="img"
        src={params.value}
        alt="Cafe Logo"
        onError={handleImageError}
        sx={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          borderRadius: 1,
          boxShadow: 1,
          cursor: "pointer",
          border: "1px solid #777777ff",
          transition: "transform 0.2s ease-in-out",
          "&:hover": {
            transform: "scale(1.3)",
            zIndex: 10,
            position: "relative",
          },
        }}
      />
    </Box>
  );
};

const CafeList: React.FC = () => {
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [locations, setLocations] = useState<string[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string>("");

  useEffect(() => {
    fetchCafes();
  }, []);

  const fetchCafes = async () => {
    try {
      setLoading(true);
      const data = await api.getCafes();
      setCafes(data);
      const uniqueLocations = Array.from(
        new Set(data.map((cafe) => cafe.location))
      );
      setLocations(uniqueLocations);
    } catch (error) {
      console.error("Error fetching cafes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this cafe?")) {
      try {
        setLoading(true);
        await api.deleteCafe(id);
        fetchCafes();
      } catch (error) {
        console.error("Error deleting cafe:", error);
      } finally {
        setLoading(false);
      }
    }
  };

  const filteredCafes = selectedLocation
    ? cafes.filter((cafe) => cafe.location === selectedLocation)
    : cafes;

  const columnDefs: ColDef[] = [
    {
      headerName: "Logo",
      field: "logo",
      cellRenderer: LogoRenderer,
      width: 80,
      filter: false,
      sortable: false,
    },
    { headerName: "Name", field: "name", filter: true },
    {
      headerName: "Description",
      field: "description",
      filter: true,
      width: 500,
    },
    { headerName: "Employees", field: "employees", filter: true },
    { headerName: "Location", field: "location", filter: true },
    {
      headerName: "Actions",
      field: "id",
      width: 200,
      cellRenderer: (params: ICellRendererParams) => (
        <div>
          <Button
            component={Link}
            to={`/cafes/edit/${params.value}`}
            variant="outlined"
            color="primary"
            size="small"
            style={{ marginRight: 10 }}
          >
            Edit
          </Button>
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => handleDelete(params.value)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <FormControl style={{ minWidth: 250 }}>
          <InputLabel>Filter by Location</InputLabel>
          <Select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value as string)}
            label="Filter by Location"
          >
            <MenuItem value="">All Locations</MenuItem>
            {locations.map((location) => (
              <MenuItem key={location} value={location}>
                {location}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button
          component={Link}
          to="/cafes/new"
          variant="contained"
          color="primary"
          sx={{
            whiteSpace: "nowrap",
          }}
        >
          Add New Café
        </Button>
      </div>

      <div className="ag-theme-alpine" style={{ height: 500, width: "100%" }}>
        <AgGridReact
          rowData={filteredCafes}
          columnDefs={columnDefs}
          pagination={true}
          paginationPageSize={10}
          domLayout="autoHeight"
        />
      </div>
    </div>
  );
};

export default CafeList;
