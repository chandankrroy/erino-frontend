import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AgGridReact } from 'ag-grid-react';
import { leadsAPI } from '../services/api';

const LeadsList = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  
  const [filters, setFilters] = useState({
    first_name: '',
    last_name: '',
    email: '',
    company: '',
    city: '',
    status: '',
    source: '',
    score_min: '',
    score_max: '',
    value_min: '',
    value_max: '',
    created_after: '',
    created_before: '',
    is_qualified: ''
  });

  const navigate = useNavigate();

  // AG Grid column definitions
  const columnDefs = useMemo(() => [
    {
      headerName: 'Name',
      field: 'full_name',
      valueGetter: (params) => `${params.data.first_name} ${params.data.last_name}`,
      sortable: true,
      filter: true,
      width: 150
    },
    {
      headerName: 'Email',
      field: 'email',
      sortable: true,
      filter: true,
      width: 200
    },
    {
      headerName: 'Phone',
      field: 'phone',
      sortable: true,
      filter: true,
      width: 120
    },
    {
      headerName: 'Company',
      field: 'company',
      sortable: true,
      filter: true,
      width: 150
    },
    {
      headerName: 'City',
      field: 'city',
      sortable: true,
      filter: true,
      width: 150
    },
    {
      headerName: 'Status',
      field: 'status',
      sortable: true,
      filter: true,
      width: 120,
      cellRenderer: (params) => {
        const statusColors = {
          'new': '#28a745',
          'contacted': '#ffc107',
          'qualified': '#17a2b8',
          'won': '#007bff',
          'lost': '#dc3545'
        };
        return (
          <span style={{ 
            color: 'white', 
            backgroundColor: statusColors[params.value] || '#6c757d',
            padding: '4px 8px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: '500'
          }}>
            {params.value}
          </span>
        );
      }
    },
    {
      headerName: 'Score',
      field: 'score',
      sortable: true,
      filter: true,
      width: 100,
    },
    {
      headerName: 'Value',
      field: 'lead_value',
      sortable: true,
      filter: true,
      width: 120,
      valueFormatter: (params) => {
        return params.value ? `$${parseFloat(params.value).toLocaleString()}` : '-';
      }
    },
    {
      headerName: 'Source',
      field: 'source',
      sortable: true,
      filter: true,
      width: 140,
    },
    {
      headerName: 'Qualified',
      field: 'is_qualified',
      sortable: true,
      filter: true,
      width: 120,
      valueFormatter: (params) => (params.value ? 'Yes' : 'No')
    },
    {
      headerName: 'Created',
      field: 'created_at',
      sortable: true,
      filter: true,
      width: 120,
      valueFormatter: (params) => {
        return new Date(params.value).toLocaleDateString();
      }
    },
    {
      headerName: 'Actions',
      field: 'actions',
      sortable: false,
      filter: false,
      width: 120,
      cellRenderer: (params) => (
        <div className="d-flex gap-2">
          <button
            className="btn btn-primary"
            style={{ padding: '4px 8px', fontSize: '12px' }}
            onClick={() => navigate(`/leads/${params.data.id}/edit`)}
          >
            Edit
          </button>
          <button
            className="btn btn-danger"
            style={{ padding: '4px 8px', fontSize: '12px' }}
            onClick={() => handleDelete(params.data.id)}
          >
            Delete
          </button>
        </div>
      )
    }
  ], [navigate]);

  // AG Grid default column definition
  const defaultColDef = useMemo(() => ({
    resizable: true,
    sortable: true,
    filter: true,
    floatingFilter: true
  }), []);

  // Fetch leads with current filters and pagination
  const fetchLeads = async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      
      const active = Object.fromEntries(
        Object.entries(filters).filter(([_, value]) => value !== '')
      );

      // Map UI filters to backend-supported query params
      const params = {
        page,
        limit: pagination.limit,
        // enums
        ...(active.status ? { status: active.status } : {}),
        ...(active.source ? { source: active.source } : {}),
        // strings -> contains
        ...(active.first_name ? { first_name_contains: active.first_name } : {}),
        ...(active.last_name ? { last_name_contains: active.last_name } : {}),
        ...(active.email ? { email_contains: active.email } : {}),
        ...(active.company ? { company_contains: active.company } : {}),
        ...(active.city ? { city_contains: active.city } : {}),
        // numbers
        ...(active.score_min !== undefined && active.score_min !== '' ? { score_gt: Number(active.score_min) } : {}),
        ...(active.score_max !== undefined && active.score_max !== '' ? { score_lt: Number(active.score_max) } : {}),
        ...(active.value_min !== undefined && active.value_min !== '' ? { value_min: Number(active.value_min) } : {}),
        ...(active.value_max !== undefined && active.value_max !== '' ? { value_max: Number(active.value_max) } : {}),
        // dates (back-compat)
        ...(active.created_after ? { created_after: active.created_after } : {}),
        ...(active.created_before ? { created_before: active.created_before } : {}),
        // boolean
        ...(active.is_qualified !== undefined && active.is_qualified !== '' ? { is_qualified: active.is_qualified === 'true' } : {}),
      };
      
      const response = await leadsAPI.getAll(params);
      setLeads(response.data.leads);
      setPagination(response.data.pagination);
    } catch (err) {
      setError('Failed to fetch leads. Please try again.');
      console.error('Fetch leads error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle filter changes
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Apply filters
  const applyFilters = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchLeads(1);
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      first_name: '',
      last_name: '',
      email: '',
      company: '',
      status: '',
      source: '',
      priority: '',
      value_min: '',
      value_max: '',
      created_after: '',
      created_before: ''
    });
    setPagination(prev => ({ ...prev, page: 1 }));
    fetchLeads(1);
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
    fetchLeads(newPage);
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await leadsAPI.delete(id);
        fetchLeads(pagination.page);
      } catch (err) {
        setError('Failed to delete lead. Please try again.');
      }
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchLeads();
  }, []);

  if (loading && leads.length === 0) {
    return <div className="loading">Loading leads...</div>;
  }

  return (
    <div className="container">
      {/* Filters Section */}
      <div className="filters-container">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3>Filters</h3>
          <div className="d-flex gap-2">
            <button className="btn btn-primary" onClick={applyFilters}>
              Apply Filters
            </button>
            <button className="btn btn-secondary" onClick={clearFilters}>
              Clear All
            </button>
          </div>
        </div>
        
        <div className="filters-grid">
          <div className="filter-group">
            <label className="filter-label">First Name</label>
            <input
              type="text"
              className="filter-input"
              value={filters.first_name}
              onChange={(e) => handleFilterChange('first_name', e.target.value)}
              placeholder="Search first name..."
            />
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Last Name</label>
            <input
              type="text"
              className="filter-input"
              value={filters.last_name}
              onChange={(e) => handleFilterChange('last_name', e.target.value)}
              placeholder="Search last name..."
            />
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Email</label>
            <input
              type="text"
              className="filter-input"
              value={filters.email}
              onChange={(e) => handleFilterChange('email', e.target.value)}
              placeholder="Search email..."
            />
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Company</label>
            <input
              type="text"
              className="filter-input"
              value={filters.company}
              onChange={(e) => handleFilterChange('company', e.target.value)}
              placeholder="Search company..."
            />
          </div>
          
          <div className="filter-group">
            <label className="filter-label">City</label>
            <input
              type="text"
              className="filter-input"
              value={filters.city}
              onChange={(e) => handleFilterChange('city', e.target.value)}
              placeholder="Search city..."
            />
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Status</label>
            <select
              className="filter-input"
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Source</label>
            <select
              className="filter-input"
              value={filters.source}
              onChange={(e) => handleFilterChange('source', e.target.value)}
            >
              <option value="">All Sources</option>
              <option value="website">Website</option>
              <option value="facebook_ads">Facebook Ads</option>
              <option value="google_ads">Google Ads</option>
              <option value="referral">Referral</option>
              <option value="events">Events</option>
              <option value="other">Other</option>
            </select>
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Value Min</label>
            <input
              type="number"
              className="filter-input"
              value={filters.value_min}
              onChange={(e) => handleFilterChange('value_min', e.target.value)}
              placeholder="Min value..."
            />
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Value Max</label>
            <input
              type="number"
              className="filter-input"
              value={filters.value_max}
              onChange={(e) => handleFilterChange('value_max', e.target.value)}
              placeholder="Max value..."
            />
          </div>

          <div className="filter-group">
            <label className="filter-label">Score Min</label>
            <input
              type="number"
              className="filter-input"
              value={filters.score_min}
              onChange={(e) => handleFilterChange('score_min', e.target.value)}
              placeholder="Min score..."
              min="0"
              max="100"
            />
          </div>

          <div className="filter-group">
            <label className="filter-label">Score Max</label>
            <input
              type="number"
              className="filter-input"
              value={filters.score_max}
              onChange={(e) => handleFilterChange('score_max', e.target.value)}
              placeholder="Max score..."
              min="0"
              max="100"
            />
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Created After</label>
            <input
              type="date"
              className="filter-input"
              value={filters.created_after}
              onChange={(e) => handleFilterChange('created_after', e.target.value)}
            />
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Created Before</label>
            <input
              type="date"
              className="filter-input"
              value={filters.created_before}
              onChange={(e) => handleFilterChange('created_before', e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label className="filter-label">Qualified</label>
            <select
              className="filter-input"
              value={filters.is_qualified}
              onChange={(e) => handleFilterChange('is_qualified', e.target.value)}
            >
              <option value="">Any</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>
        </div>
      </div>

      {/* Leads Table */}
      <div className="table-container">
        <div className="table-header">
          <h2 className="table-title">Leads ({pagination.total})</h2>
          <Link to="/leads/new" className="btn btn-primary">
            Add New Lead
          </Link>
        </div>
        
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}
        
        <div className="ag-theme-alpine" style={{ height: '600px', width: '100%' }}>
          <AgGridReact
            rowData={leads}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            pagination={false}
            paginationPageSize={pagination.limit}
            domLayout="autoHeight"
            animateRows={true}
            suppressRowClickSelection={true}
          />
        </div>
        
        {/* Pagination Controls */}
        {pagination.pages > 1 && (
          <div className="d-flex justify-content-center align-items-center gap-2 mt-4">
            <button
              className="btn btn-secondary"
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
            >
              Previous
            </button>
            
            <span>
              Page {pagination.page} of {pagination.pages}
            </span>
            
            <button
              className="btn btn-secondary"
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.pages}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadsList;
