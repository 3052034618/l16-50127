import { useState, useEffect } from 'react';
import { Table, Select, DatePicker, Form, Button, Space, Spin, Alert, Card, Typography } from 'antd';
import { FilterOutlined, ReloadOutlined } from '@ant-design/icons';
import { getAuditLogs } from '../api/audit';
import type { AuditLog, AuditLogFilters, AuditLogResponse } from '../api/audit';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

const AuditLogs = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<AuditLogFilters>({});

  const fetchLogs = async (currentFilters: AuditLogFilters, currentPage: number, currentPageSize: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAuditLogs({
        ...currentFilters,
        page: currentPage,
        pageSize: currentPageSize,
      });
      const data: AuditLogResponse = response.data;
      setLogs(data.items);
      setTotal(data.total);
      setPage(data.page);
      setPageSize(data.pageSize);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(filters, page, pageSize);
  }, []);

  const handleFilter = () => {
    setPage(1);
    fetchLogs(filters, 1, pageSize);
  };

  const handleReset = () => {
    setFilters({});
    setPage(1);
    fetchLogs({}, 1, pageSize);
  };

  const handleTableChange = (pagination: { current?: number; pageSize?: number }) => {
    const newPage = pagination.current || 1;
    const newPageSize = pagination.pageSize || 10;
    setPage(newPage);
    setPageSize(newPageSize);
    fetchLogs(filters, newPage, newPageSize);
  };

  const actionOptions = [
    { value: 'create', label: 'Create' },
    { value: 'update', label: 'Update' },
    { value: 'delete', label: 'Delete' },
    { value: 'login', label: 'Login' },
    { value: 'logout', label: 'Logout' },
    { value: 'invite', label: 'Invite' },
    { value: 'role_change', label: 'Role Change' },
  ];

  const columns = [
    {
      title: 'Timestamp',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 180,
      render: (ts: string) => dayjs(ts).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: 'User',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      render: (action: string) => (
        <span
          style={{
            padding: '2px 8px',
            borderRadius: 4,
            background:
              action === 'create'
                ? '#f6ffed'
                : action === 'delete'
                  ? '#fff2f0'
                  : action === 'login'
                    ? '#e6f7ff'
                    : '#fff7e6',
            color:
              action === 'create'
                ? '#52c41a'
                : action === 'delete'
                  ? '#ff4d4f'
                  : action === 'login'
                    ? '#1677ff'
                    : '#fa8c16',
          }}
        >
          {action}
        </span>
      ),
    },
    {
      title: 'Resource',
      dataIndex: 'resource',
      key: 'resource',
    },
    {
      title: 'Details',
      dataIndex: 'details',
      key: 'details',
      ellipsis: true,
    },
    {
      title: 'IP',
      dataIndex: 'ip',
      key: 'ip',
      width: 140,
    },
  ];

  if (error && !loading && logs.length === 0) {
    return <Alert type="error" message={error} />;
  }

  return (
    <div>
      <Typography.Title level={4}>Audit Logs</Typography.Title>

      <Card style={{ marginBottom: 16 }}>
        <Form layout="inline">
          <Form.Item label="User">
            <Select
              allowClear
              placeholder="Filter by user"
              style={{ width: 180 }}
              value={filters.userId}
              onChange={(value) => setFilters({ ...filters, userId: value })}
              options={[]}
            />
          </Form.Item>
          <Form.Item label="Action">
            <Select
              allowClear
              placeholder="Filter by action"
              style={{ width: 160 }}
              value={filters.action}
              onChange={(value) => setFilters({ ...filters, action: value })}
              options={actionOptions}
            />
          </Form.Item>
          <Form.Item label="Date Range">
            <RangePicker
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  setFilters({
                    ...filters,
                    startDate: dates[0].format('YYYY-MM-DD'),
                    endDate: dates[1].format('YYYY-MM-DD'),
                  });
                } else {
                  const { startDate, endDate, ...rest } = filters;
                  setFilters(rest);
                }
              }}
            />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" icon={<FilterOutlined />} onClick={handleFilter}>
                Filter
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                Reset
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={logs}
          rowKey="id"
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            showTotal: (t) => `Total ${t} entries`,
          }}
          onChange={handleTableChange}
        />
      </Spin>
    </div>
  );
};

export default AuditLogs;
