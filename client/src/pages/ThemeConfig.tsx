import { useState } from 'react';
import { Card, Form, Button, ColorPicker, Upload, message, Row, Col, Typography } from 'antd';
import { UploadOutlined, SaveOutlined } from '@ant-design/icons';
import { useThemeStore } from '../store/theme';
import { uploadLogo } from '../api/theme';
import type { UploadFile } from 'antd';

const ThemeConfig = () => {
  const { themeConfig, saveTheme } = useThemeStore();
  const [saving, setSaving] = useState(false);
  const [primaryColor, setPrimaryColor] = useState(themeConfig.primaryColor);
  const [secondaryColor, setSecondaryColor] = useState(themeConfig.secondaryColor);
  const [logoUrl, setLogoUrl] = useState<string | undefined>(themeConfig.logoUrl);
  const [uploading, setUploading] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveTheme({
        primaryColor,
        secondaryColor,
        logoUrl,
      });
      message.success('Theme saved successfully');
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to save theme');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (file: UploadFile) => {
    setUploading(true);
    try {
      const response = await uploadLogo(file.originFileObj as File);
      setLogoUrl(response.data.url);
      message.success('Logo uploaded');
    } catch (err: any) {
      message.error(err.response?.data?.message || 'Failed to upload logo');
    } finally {
      setUploading(false);
    }
    return false;
  };

  return (
    <div>
      <Typography.Title level={4}>Theme Customization</Typography.Title>
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={14}>
          <Card title="Appearance Settings">
            <Form layout="vertical">
              <Form.Item label="Primary Color">
                <ColorPicker
                  value={primaryColor}
                  onChange={(_, hex) => setPrimaryColor(hex)}
                  showText
                />
              </Form.Item>
              <Form.Item label="Secondary Color">
                <ColorPicker
                  value={secondaryColor}
                  onChange={(_, hex) => setSecondaryColor(hex)}
                  showText
                />
              </Form.Item>
              <Form.Item label="Logo">
                <Upload
                  beforeUpload={() => false}
                  onChange={(info) => {
                    if (info.file) {
                      handleUpload(info.file);
                    }
                  }}
                  maxCount={1}
                  accept="image/*"
                  fileList={[]}
                >
                  <Button icon={<UploadOutlined />} loading={uploading}>
                    Upload Logo
                  </Button>
                </Upload>
                {logoUrl && (
                  <div style={{ marginTop: 12 }}>
                    <img
                      src={logoUrl}
                      alt="Logo preview"
                      style={{ maxHeight: 80, maxWidth: 200 }}
                    />
                  </div>
                )}
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  onClick={handleSave}
                  loading={saving}
                  size="large"
                >
                  Save Theme
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Preview">
            <div style={{ padding: 24, borderRadius: 8, border: '1px solid #f0f0f0' }}>
              <div
                style={{
                  background: primaryColor,
                  color: '#fff',
                  padding: '16px 24px',
                  borderRadius: '8px 8px 0 0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                {logoUrl && (
                  <img src={logoUrl} alt="" style={{ height: 32, width: 'auto' }} />
                )}
                <Typography.Text strong style={{ color: '#fff', fontSize: 18 }}>
                  Your Brand
                </Typography.Text>
              </div>
              <div style={{ padding: 16 }}>
                <Button
                  type="primary"
                  style={{ background: primaryColor, borderColor: primaryColor, marginRight: 8 }}
                >
                  Primary Action
                </Button>
                <Button
                  style={{
                    background: secondaryColor,
                    borderColor: secondaryColor,
                    color: '#fff',
                  }}
                >
                  Secondary
                </Button>
              </div>
              <div
                style={{
                  padding: 16,
                  background: secondaryColor,
                  color: '#fff',
                  borderRadius: '0 0 8px 8px',
                }}
              >
                Footer with secondary color
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ThemeConfig;
