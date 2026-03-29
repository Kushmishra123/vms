'use client';

import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Upload, message, Card, Row, Col, Space } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd/es/upload/interface';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';

export default function AddVisitor() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  
  const [photoFileList, setPhotoFileList] = useState<UploadFile[]>([]);
  const [idProofFileList, setIdProofFileList] = useState<UploadFile[]>([]);
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    setCurrentTime(dayjs().format('DD MMM YYYY, hh:mm A'));
    const timer = setInterval(() => {
      setCurrentTime(dayjs().format('DD MMM YYYY, hh:mm A'));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const onFinish = async (values: any) => {
    if (photoFileList.length === 0 || idProofFileList.length === 0) {
      message.error('Please upload both a profile photo and an ID proof');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('phone', values.phone);
      formData.append('email', values.email || '');
      formData.append('purpose', values.purpose);
      formData.append('personToMeet', values.personToMeet);
      
      const photoFile = photoFileList[0].originFileObj as File;
      const idProofFile = idProofFileList[0].originFileObj as File;
      
      formData.append('photo', photoFile);
      formData.append('idProof', idProofFile);

      const res = await fetch('/api/visitors', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        message.success('Visitor checked in successfully!');
        form.resetFields();
        setPhotoFileList([]);
        setIdProofFileList([]);
        router.push('/dashboard');
      } else {
        message.error(data.error || 'Failed to check in visitor');
      }
    } catch (error) {
      message.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  const handlePreview = async (file: UploadFile) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj as File);
    }
    const src = file.url || (file.preview as string);
    const image = new Image();
    image.src = src;
    const imgWindow = window.open(src);
    imgWindow?.document.write(image.outerHTML);
  };

  return (
    <Card title={<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <h2 style={{ margin: 0 }}>Add New Visitor</h2>
      <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#666' }}>Time: {currentTime}</span>
    </div>} style={{ maxWidth: 800, margin: '0 auto' }}>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={true}
      >
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="name" label="Full Name" rules={[{ required: true, message: 'Please enter full name' }]}>
              <Input placeholder="John Doe" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="phone" label="Phone Number" rules={[{ required: true, message: 'Please enter phone number' }]}>
              <Input placeholder="+1 234 567 8900" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="email" label="Email" rules={[{ type: 'email', message: 'Please enter a valid email' }]}>
              <Input placeholder="john@example.com" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="personToMeet" label="Person to Meet" rules={[{ required: true, message: 'Please enter person to meet' }]}>
              <Input placeholder="Jane Smith" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="purpose" label="Purpose of Visit" rules={[{ required: true, message: 'Please enter purpose of visit' }]}>
          <Input.TextArea rows={3} placeholder="Meeting / Interview / Delivery" />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item label="Profile Photo" required tooltip="Please upload a clear picture of the visitor">
              <Upload
                listType="picture-card"
                maxCount={1}
                fileList={photoFileList}
                onChange={({ fileList }) => setPhotoFileList(fileList)}
                onPreview={handlePreview}
                beforeUpload={() => false}
                accept="image/*"
              >
                {photoFileList.length < 1 && (
                  <div>
                    <UploadOutlined />
                    <div style={{ marginTop: 8 }}>Upload Photo</div>
                  </div>
                )}
              </Upload>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="ID Proof Image" required tooltip="Upload a valid government-issued ID">
              <Upload
                listType="picture-card"
                maxCount={1}
                fileList={idProofFileList}
                onChange={({ fileList }) => setIdProofFileList(fileList)}
                onPreview={handlePreview}
                beforeUpload={() => false}
                accept="image/*"
              >
                {idProofFileList.length < 1 && (
                  <div>
                    <UploadOutlined />
                    <div style={{ marginTop: 8 }}>Upload ID</div>
                  </div>
                )}
              </Upload>
            </Form.Item>
          </Col>
        </Row>

        <Form.Item style={{ marginTop: 24, marginBottom: 0 }}>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading} size="large">
              Check-in Visitor
            </Button>
            <Button size="large" onClick={() => {
              form.resetFields();
              setPhotoFileList([]);
              setIdProofFileList([]);
            }}>
              Clear
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}
