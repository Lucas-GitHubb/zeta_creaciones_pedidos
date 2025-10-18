import React, { useState } from 'react';
import { Layout, Menu, Breadcrumb } from 'antd';
import {
  FileAddOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  BarChartOutlined,
  DashboardOutlined
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { Color } from 'antd/es/color-picker';


const { Header, Content, Footer, Sider } = Layout;

const items = [
  {
    key: 'home',
    icon: <DashboardOutlined />,
    label: 'Home',
    route: '/home',
  },
  
  {
    key: 'crear-pedidos',
    icon: <FileAddOutlined />,
    label: 'Crear Pedidos',
    route: '/crear-pedidos',
  },
  {
    key: 'mis-pedidos',
    icon: <ShoppingCartOutlined />,
    label: 'Mis Pedidos',
    route: '/mis-pedidos',
  },
  {
    key: 'proveedores',
    icon: <TeamOutlined />,
    label: 'Proveedores',
    route: '/proveedores',
  },
  {
    key: 'reportes',
    icon: <BarChartOutlined />,
    label: 'Reportes',
    route: '/reportes',
  },
];

const AppLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleMenuClick = (e) => {
    const item = items.find((i) => i.key === e.key);
    if (item) {
      navigate(item.route);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={(value) => setCollapsed(value)}>
        <div className="demo-logo-vertical" style={{ height: 40, margin: 16, background: 'rgba(0, 0, 0, 0.3)' }} />
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[items.find((i) => i.route === location.pathname)?.key]}
          onClick={handleMenuClick}
          items={items}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: '#001653ff' }} />
        <Content style={{ margin: '0 10px' }}>
          <Breadcrumb style={{ margin: '16px 0' }}>
            {location.pathname.split('/').filter(Boolean).map((segment, idx) => (
              <Breadcrumb.Item key={idx}>{segment.replace('-', ' ').toUpperCase()}</Breadcrumb.Item>
            ))}
          </Breadcrumb>
          <div style={{ padding: 5, minHeight: 500, background: '#fff', overflowX: 'auto' }}>
            {children}
          </div>
        </Content>
        <Footer style={{ textAlign: 'center', background: '#ffffffff'}}>© Gestión de Pedidos - Todos los derechos reservados {new Date().getFullYear()}</Footer>
      </Layout>
    </Layout>
  );
};

export default AppLayout;
