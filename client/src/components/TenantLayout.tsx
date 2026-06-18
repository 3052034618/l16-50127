import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useParams } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Space, Typography } from 'antd';
import {
  DashboardOutlined,
  TeamOutlined,
  DollarOutlined,
  FormatPainterOutlined,
  FileSearchOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../store/auth';
import { useThemeStore } from '../store/theme';

const { Header, Sider, Content } = Layout;

const TenantLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { subdomain } = useParams();
  const { user, tenant, logout } = useAuthStore();
  const { themeConfig, loadTheme } = useThemeStore();

  useEffect(() => {
    loadTheme();
  }, [loadTheme]);

  const basePath = `/${subdomain}`;

  const menuItems = [
    {
      key: `${basePath}/dashboard`,
      icon: <DashboardOutlined />,
      label: 'Dashboard',
    },
    {
      key: `${basePath}/members`,
      icon: <TeamOutlined />,
      label: 'Members',
    },
    {
      key: `${basePath}/billing`,
      icon: <DollarOutlined />,
      label: 'Billing',
    },
    {
      key: `${basePath}/theme`,
      icon: <FormatPainterOutlined />,
      label: 'Theme',
    },
    {
      key: `${basePath}/audit-logs`,
      icon: <FileSearchOutlined />,
      label: 'Audit Logs',
    },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  const handleLogout = () => {
    logout();
    navigate(`${basePath}/login`);
  };

  const dropdownItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: handleLogout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        style={{ background: '#fff' }}
      >
        <div style={{ padding: '16px', textAlign: 'center' }}>
          {tenant?.name || subdomain}
        </div>
        <Menu
          mode="inline"
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <Typography.Title level={4} style={{ margin: 0, color: themeConfig.primaryColor }}>
            {tenant?.name || 'Tenant Admin'}
          </Typography.Title>
          <Dropdown menu={{ items: dropdownItems }} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} />
              <span>{user?.name || 'User'}</span>
            </Space>
          </Dropdown>
        </Header>
        <Content style={{ margin: '24px', padding: '24px', background: '#fff', borderRadius: 8 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default TenantLayout;
