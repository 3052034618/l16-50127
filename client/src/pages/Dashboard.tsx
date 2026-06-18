import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Col, Row, Statistic, Progress, Spin, Alert, Typography } from 'antd';
import {
  ApiOutlined,
  DollarOutlined,
  TeamOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { getUsage, getQuota } from '../api/metering';
import { getCurrentBilling } from '../api/billing';
import type { QuotaData } from '../api/metering';
import type { CurrentBilling } from '../api/billing';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quota, setQuota] = useState<QuotaData | null>(null);
  const [billing, setBilling] = useState<CurrentBilling | null>(null);
  const [apiUsage, setApiUsage] = useState(0);
  const { subdomain } = useParams();
  const navigate = useNavigate();

  const basePath = `/${subdomain}`;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [quotaRes, billingRes, usageRes] = await Promise.all([
          getQuota(),
          getCurrentBilling(),
          getUsage('month'),
        ]);
        setQuota(quotaRes.data);
        setBilling(billingRes.data);
        setApiUsage(usageRes.data.apiCalls);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;
  }

  if (error) {
    return <Alert type="error" message={error} />;
  }

  const usagePercent = quota ? Math.round((quota.currentApiCalls / quota.apiCallLimit) * 100) : 0;

  return (
    <div>
      <Typography.Title level={4}>Dashboard</Typography.Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="API Calls This Month"
              value={apiUsage}
              suffix={`/ ${quota?.apiCallLimit || 0}`}
              prefix={<ApiOutlined />}
            />
            <Progress
              percent={usagePercent}
              status={usagePercent > 80 ? 'exception' : 'active'}
              style={{ marginTop: 12 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Current Period Charges"
              value={billing?.totalCharge || 0}
              prefix="$"
              suffix={<DollarOutlined />}
            />
            <Typography.Text type="secondary" style={{ marginTop: 8, display: 'block' }}>
              {billing?.tier ? `Tier: ${billing.tier}` : 'No active tier'}
            </Typography.Text>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Active Members"
              value={quota?.currentMembers || 0}
              suffix={`/ ${quota?.memberLimit || 0}`}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Typography.Title level={5} style={{ marginTop: 32 }}>
        Quick Actions
      </Typography.Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card hoverable onClick={() => navigate(`${basePath}/members`)}>
            <Card.Meta
              avatar={<TeamOutlined style={{ fontSize: 24 }} />}
              title="Manage Members"
              description="Invite and manage team members"
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card hoverable onClick={() => navigate(`${basePath}/billing`)}>
            <Card.Meta
              avatar={<DollarOutlined style={{ fontSize: 24 }} />}
              title="View Billing"
              description="Check invoices and usage details"
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card hoverable onClick={() => navigate(`${basePath}/theme`)}>
            <Card.Meta
              avatar={<SettingOutlined style={{ fontSize: 24 }} />}
              title="Customize Theme"
              description="Brand your tenant portal"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
