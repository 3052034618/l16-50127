import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Drawer,
  Descriptions,
  Tag,
  Spin,
  Alert,
  Row,
  Col,
  Statistic,
  Typography,
  Button,
} from 'antd';
import { DollarOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { getInvoices, getInvoice, getCurrentBilling, settleBilling } from '../api/billing';
import { getQuota } from '../api/metering';
import type { Invoice, CurrentBilling } from '../api/billing';
import type { QuotaData } from '../api/metering';
import dayjs from 'dayjs';
import { message } from 'antd';

const Billing = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [currentBilling, setCurrentBilling] = useState<CurrentBilling | null>(null);
  const [quota, setQuota] = useState<QuotaData | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [settling, setSettling] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [invoicesRes, billingRes, quotaRes] = await Promise.all([
        getInvoices(),
        getCurrentBilling(),
        getQuota(),
      ]);
      setInvoices(invoicesRes.data);
      setCurrentBilling(billingRes.data);
      setQuota(quotaRes.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load billing data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleViewInvoice = async (id: string) => {
    try {
      const response = await getInvoice(id);
      setSelectedInvoice(response.data);
      setDrawerOpen(true);
    } catch (err: any) {
      message.error('Failed to load invoice details');
    }
  };

  const handleSettle = async () => {
    setSettling(true);
    try {
      await settleBilling();
      message.success('Billing settled successfully');
      fetchData();
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to settle billing');
    } finally {
      setSettling(false);
    }
  };

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;
  }

  if (error) {
    return <Alert type="error" message={error} />;
  }

  const columns = [
    {
      title: 'Period',
      dataIndex: 'period',
      key: 'period',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => `$${amount.toFixed(2)}`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const color = status === 'paid' ? 'green' : status === 'pending' ? 'orange' : 'red';
        const icon = status === 'paid' ? <CheckCircleOutlined /> : <ClockCircleOutlined />;
        return (
          <Tag color={color} icon={icon}>
            {status.toUpperCase()}
          </Tag>
        );
      },
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: unknown, record: Invoice) => (
        <Button type="link" onClick={() => handleViewInvoice(record.id)}>
          View Details
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Typography.Title level={4}>Billing</Typography.Title>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Current Billing Period">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Period">
                {currentBilling
                  ? `${dayjs(currentBilling.periodStart).format('YYYY-MM-DD')} — ${dayjs(currentBilling.periodEnd).format('YYYY-MM-DD')}`
                  : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Base Charge">
                ${currentBilling?.baseCharge.toFixed(2) || '0.00'}
              </Descriptions.Item>
              <Descriptions.Item label="Usage Charge">
                ${currentBilling?.usageCharge.toFixed(2) || '0.00'}
              </Descriptions.Item>
              <Descriptions.Item label="Total">
                <Statistic
                  value={currentBilling?.totalCharge || 0}
                  prefix="$"
                  valueStyle={{ fontSize: 20 }}
                />
              </Descriptions.Item>
              <Descriptions.Item label="Tier">
                <Tag color="blue">{currentBilling?.tier || 'Free'}</Tag>
              </Descriptions.Item>
            </Descriptions>
            <Button
              type="primary"
              icon={<DollarOutlined />}
              onClick={handleSettle}
              loading={settling}
              style={{ marginTop: 16 }}
            >
              Settle Now
            </Button>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Usage Tier">
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Plan">{quota?.plan || 'Free'}</Descriptions.Item>
              <Descriptions.Item label="API Call Limit">
                {quota?.apiCallLimit.toLocaleString() || '0'}
              </Descriptions.Item>
              <Descriptions.Item label="Current API Calls">
                {quota?.currentApiCalls.toLocaleString() || '0'}
              </Descriptions.Item>
              <Descriptions.Item label="Member Limit">
                {quota?.memberLimit || '0'}
              </Descriptions.Item>
              <Descriptions.Item label="Storage Limit">
                {quota?.storageLimit || '0'} MB
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>

      <Card title="Invoice History">
        <Table
          columns={columns}
          dataSource={invoices}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Drawer
        title={`Invoice ${selectedInvoice?.period || ''}`}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={480}
      >
        {selectedInvoice && (
          <Descriptions column={1}>
            <Descriptions.Item label="ID">{selectedInvoice.id}</Descriptions.Item>
            <Descriptions.Item label="Period">{selectedInvoice.period}</Descriptions.Item>
            <Descriptions.Item label="Amount">
              ${selectedInvoice.amount.toFixed(2)}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color={selectedInvoice.status === 'paid' ? 'green' : 'orange'}>
                {selectedInvoice.status.toUpperCase()}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Due Date">
              {dayjs(selectedInvoice.dueDate).format('YYYY-MM-DD')}
            </Descriptions.Item>
            <Descriptions.Item label="Created">
              {dayjs(selectedInvoice.createdAt).format('YYYY-MM-DD HH:mm')}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default Billing;
