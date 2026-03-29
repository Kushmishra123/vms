'use client';

import React, { useEffect, useState } from 'react';
import { Table, Tag, Button, Input, message, Modal } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { SearchOutlined, CheckCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

interface Visitor {
  _id: string;
  name: string;
  phone: string;
  purpose: string;
  personToMeet: string;
  checkInTime: string;
  checkOutTime?: string;
  status: 'IN' | 'OUT';
  photo: string;
  idProof: string;
}

export default function Dashboard() {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchText, setSearchText] = useState('');

  const fetchVisitors = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/visitors');
      const data = await res.json();
      if (data.success) {
        setVisitors(data.visitors);
      } else {
        message.error(data.error || 'Failed to fetch visitors');
      }
    } catch (error) {
      message.error('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  const handleCheckOut = async (id: string) => {
    try {
      const res = await fetch(`/api/visitors/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'OUT' }),
      });
      const data = await res.json();
      if (data.success) {
        message.success('Visitor checked out successfully');
        fetchVisitors();
      } else {
        message.error(data.error || 'Failed to check out');
      }
    } catch (error) {
      message.error('Error checking out');
    }
  };

  const showImages = (photo: string, idProof: string) => {
    Modal.info({
      title: 'Visitor Documents',
      width: 600,
      content: (
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 200px' }}>
            <h4>Photo</h4>
            <img src={photo} alt="Visitor Photo" style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }} />
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <h4>ID Proof</h4>
            <img src={idProof} alt="ID Proof" style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }} />
          </div>
        </div>
      ),
      okText: 'Close',
    });
  };

  const columns: ColumnsType<Visitor> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      filteredValue: searchText ? [searchText] : null,
      onFilter: (value, record) => 
        record.name.toLowerCase().includes(String(value).toLowerCase()) ||
        record.phone.includes(String(value)) ||
        record.purpose.toLowerCase().includes(String(value).toLowerCase()),
    },
    { title: 'Phone', dataIndex: 'phone', key: 'phone' },
    { title: 'Purpose', dataIndex: 'purpose', key: 'purpose' },
    { title: 'Person to Meet', dataIndex: 'personToMeet', key: 'personToMeet' },
    { 
      title: 'Check-in Time', 
      dataIndex: 'checkInTime', 
      key: 'checkInTime',
      render: (time) => dayjs(time).format('DD MMM YYYY, hh:mm A')
    },
    { 
      title: 'Check-out Time', 
      dataIndex: 'checkOutTime', 
      key: 'checkOutTime',
      render: (time) => time ? dayjs(time).format('DD MMM YYYY, hh:mm A') : '-'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'IN' ? 'green' : 'red'}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          {record.status === 'IN' && (
            <Button 
              type="primary" 
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => handleCheckOut(record._id)}
            >
              Checkout
            </Button>
          )}
          <Button size="small" onClick={() => showImages(record.photo, record.idProof)}>
            Docs
          </Button>
        </div>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Visitor Dashboard</h2>
        <Input
          placeholder="Search by name, phone or purpose"
          prefix={<SearchOutlined />}
          style={{ width: 300 }}
          onChange={e => setSearchText(e.target.value)}
        />
      </div>
      <Table 
        columns={columns} 
        dataSource={visitors} 
        rowKey="_id" 
        loading={loading}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 'max-content' }}
      />
    </div>
  );
}
