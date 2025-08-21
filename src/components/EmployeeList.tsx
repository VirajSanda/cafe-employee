import React, { useState, useEffect } from "react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import { Backdrop, Button, CircularProgress } from "@mui/material";
import { Link, useSearchParams } from "react-router-dom";
import type { Employee } from "../types";
import { api } from "../services/api";
import dayjs from "dayjs";

const EmployeeList: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchParams] = useSearchParams();
  const cafeId = searchParams.get("cafe");

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await api.getEmployees();
      setEmployees(data);
    } catch (error) {
      console.error("Error fetching employees:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      try {
        setLoading(true);
        await api.deleteEmployee(id);
        fetchEmployees();
      } catch (error) {
        console.error("Error deleting employee:", error);
      } finally {
        setLoading(false);
      }
    }
  };

  const filteredEmployees = cafeId
    ? employees.filter((employee) => employee.cafeId === cafeId)
    : employees;

  const columnDefs: ColDef[] = [
    { headerName: "ID", field: "id", width: 110 },
    { headerName: "Name", field: "name", filter: true },
    { headerName: "Email Address", field: "emailAddress", filter: true },
    {
      headerName: "Phone Number",
      field: "phoneNumber",
      filter: true,
      width: 150,
    },
    { headerName: "Gender", field: "gender", width: 100 },
    { headerName: "Cafe Name", field: "cafeName", filter: true },
    {
      headerName: "Days worked in the café",
      valueGetter: (params) => {
        if (!params.data?.startDate) return null;

        // Parse date (using dayjs for safety, but can also use Date)
        const start = dayjs(params.data.startDate);
        const today = dayjs();

        return today.diff(start, "day"); // returns number of days
      },
      filter: "agNumberColumnFilter", // since it's numeric
    },
    {
      headerName: "Actions",
      field: "id",
      width: 200,
      cellRenderer: (params: ICellRendererParams) => (
        <div>
          <Button
            component={Link}
            to={`/employees/edit/${params.value}`}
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
          justifyContent: "flex-end",
          marginBottom: 20,
        }}
      >
        <Button
          component={Link}
          to="/employees/new"
          variant="contained"
          color="primary"
        >
          Add New Employee
        </Button>
      </div>

      <div className="ag-theme-alpine" style={{ height: 500, width: "100%" }}>
        <AgGridReact
          rowData={filteredEmployees}
          columnDefs={columnDefs}
          pagination={true}
          paginationPageSize={10}
        />
      </div>
    </div>
  );
};

export default EmployeeList;
