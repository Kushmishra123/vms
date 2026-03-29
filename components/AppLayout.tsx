'use client';

import React from 'react';
import { Layout } from 'antd';
import Navbar from './Navbar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Navbar />
      <Layout.Content style={{ padding: '0 48px' }}>
        <div style={{ padding: 24, minHeight: 380, background: '#fff', borderRadius: 8, marginTop: 24 }}>
          {children}
        </div>
      </Layout.Content>
      <Layout.Footer style={{ textAlign: 'center' }}>
        VMS ©{new Date().getFullYear()} Created with Next.js & Ant Design
      </Layout.Footer>
    </Layout>
  );
}
