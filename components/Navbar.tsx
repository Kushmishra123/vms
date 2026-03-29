'use client';

import React from 'react';
import { Layout, Menu } from 'antd';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DashboardOutlined, UserAddOutlined } from '@ant-design/icons';

const { Header } = Layout;

export default function Navbar() {
  const pathname = usePathname();

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: <Link href="/dashboard">Dashboard</Link>,
    },
    {
      key: '/visitor/add',
      icon: <UserAddOutlined />,
      label: <Link href="/visitor/add">Add Visitor</Link>,
    },
  ];

  // Map root to dashboard for active state if needed, but otherwise exact match
  const selectedKey = pathname === '/' ? '/dashboard' : pathname;

  return (
    <Header style={{ display: 'flex', alignItems: 'center' }}>
      <div className="demo-logo" style={{ color: 'white', fontSize: '1.5rem', fontWeight: 'bold', marginRight: '2rem' }}>
        <Link href="/" style={{ color: 'white' }}>VMS</Link>
      </div>
      <Menu
        theme="dark"
        mode="horizontal"
        selectedKeys={[selectedKey]}
        items={menuItems}
        style={{ flex: 1, minWidth: 0 }}
      />
    </Header>
  );
}
