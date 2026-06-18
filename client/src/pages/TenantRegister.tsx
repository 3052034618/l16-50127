import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message, Space } from 'antd';
import {
  BankOutlined,
  MailOutlined,
  LockOutlined,
  GlobalOutlined,
  TagOutlined,
} from '@ant-design/icons';
import { registerTenant } from '../api/tenant';

interface RegisterForm {
  name: string;
  slug: string;
  adminEmail: string;
  adminPassword: string;
  subdomain: string;
}

const TenantRegister = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values: RegisterForm) => {
    setLoading(true);
    try {
      const response = await registerTenant(values);
      const tenant = response.data;
      message.success('Tenant registered successfully!');
      navigate(`/${tenant.subdomain}/login`);
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f5f5f5' }}>
      <Card style={{ width: 480 }} bordered={false}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Typography.Title level={3} style={{ textAlign: 'center', margin: 0 }}>
            Register Your Organization
          </Typography.Title>
          <Form onFinish={onFinish} layout="vertical">
            <Form.Item
              name="name"
              rules={[{ required: true, message: 'Please enter company name' }]}
            >
              <Input prefix={<BankOutlined />} placeholder="Company Name" size="large" />
            </Form.Item>
            <Form.Item
              name="slug"
              rules={[
                { required: true, message: 'Please enter a slug' },
                { pattern: /^[a-z0-9-]+$/, message: 'Slug must be lowercase alphanumeric with dashes' },
              ]}
            >
              <Input prefix={<TagOutlined />} placeholder="Company Slug" size="large" />
            </Form.Item>
            <Form.Item
              name="subdomain"
              rules={[
                { required: true, message: 'Please enter a subdomain' },
                { pattern: /^[a-z0-9-]+$/, message: 'Subdomain must be lowercase alphanumeric with dashes' },
              ]}
            >
              <Input prefix={<GlobalOutlined />} placeholder="Subdomain" size="large" />
            </Form.Item>
            <Form.Item
              name="adminEmail"
              rules={[
                { required: true, message: 'Please enter admin email' },
                { type: 'email', message: 'Please enter a valid email' },
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="Admin Email" size="large" />
            </Form.Item>
            <Form.Item
              name="adminPassword"
              rules={[
                { required: true, message: 'Please enter admin password' },
                { min: 8, message: 'Password must be at least 8 characters' },
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Admin Password" size="large" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block size="large">
                Register Organization
              </Button>
            </Form.Item>
          </Form>
        </Space>
      </Card>
    </div>
  );
};

export default TenantRegister;
