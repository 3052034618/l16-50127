import { useState, useEffect } from 'react';
import { Table, Tag, Button, Space, Spin, Alert, Typography, Popconfirm, message } from 'antd';
import { EyeOutlined, StopOutlined } from '@ant-design/icons';
import client from '../api/client';
import type { Tenant } from '../api/tenant';
import dayjs from 'dayjs';

const PlatformTenants = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tenants, setTenants] = useState<Tenant[]>([]);

  const fetchTenants = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await client.get<Tenant[]>('/tenants');
      setTenants(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load tenants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleSuspend = async (id: string) => {
    try {
      await client.put(`/tenants/${id}`, { status: 'suspended' });
      message.success('Tenant suspended');
      fetchTenants();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to suspend tenant');
    }
  };

  const handleView = (subdomain: string) => {
    window.open(`/${subdomain}/dashboard`, '_blank');
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Slug',
      dataIndex: 'slug',
      key: 'slug',
    },
    {
      title: 'Subdomain',
      dataIndex: 'subdomain',
      key: 'subdomain',
    },
    {
      title: 'Plan',
      dataIndex: 'plan',
      key: 'plan',
      render: (plan: string) => {
        const color = plan === 'enterprise' ? 'purple' : plan === 'pro' ? 'blue' : 'default';
        return <Tag color={color}>{plan?.toUpperCase() || 'FREE'}</Tag>;
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const color = status === 'active' ? 'green' : status === 'suspended' ? 'red' : 'orange';
        return <Tag color={color}>{status?.toUpperCase() || 'UNKNOWN'}</Tag>;
      },
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: unknown, record: Tenant) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleView(record.subdomain)}
          >
            View
          </Button>
          {record.status !== 'suspended' && (
            <Popconfirm
              title="Suspend this tenant?"
              description="The tenant will lose access to the platform."
              onConfirm={() => handleSuspend(record.id)}
              okText="Yes"
              cancelText="No"
            >
              <Button type="link" danger icon={<StopOutlined />}>
                Suspend
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;
  }

  if (error) {
    return <Alert type="error" message={error} />;
  }

  return (
    <div>
      <Typography.Title level={4}>Tenant Management</Typography.Title>
      <Table
        columns={columns}
        dataSource={tenants}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
};

export default PlatformTenants;
