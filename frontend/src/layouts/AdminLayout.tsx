import React, { useMemo, useState } from "react";
import { Avatar, Button, Dropdown, Layout, Menu, Modal } from "antd";
import type { MenuProps } from "antd";
import {
  VideoCameraOutlined,
  LogoutOutlined,
  LockOutlined,
  DownOutlined,
  HomeOutlined,
  AppstoreOutlined,
  CalendarOutlined,
  ProfileOutlined,
  UserOutlined,
  PictureOutlined,
  ReadOutlined,
  AreaChartOutlined,
} from "@ant-design/icons";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import logo from "@/assets/logo-cinema2.png";
import { useAuth } from "@/context/AuthContext";
import ChangePasswordForm from "@/components/ChangePasswordForm";

const { Header, Sider, Content } = Layout;

const AdminLayout: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();
  const displayName = user?.username || "Admin";
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  const items: MenuProps["items"] = useMemo(
    () => [
      {
        key: "/admin/dashboard",
        icon: <AreaChartOutlined />,
        label: <Link to="/admin/dashboard">Thống kê</Link>,
      },
      {
        key: "/admin/movie",
        icon: <VideoCameraOutlined />,
        label: <Link to="/admin/movie">Phim</Link>,
      },
      {
        key: "/admin/theater",
        icon: <HomeOutlined />,
        label: <Link to="/admin/theater">Rạp chiếu</Link>,
      },
      {
        key: "/admin/rooms",
        icon: <AppstoreOutlined />,
        label: <Link to="/admin/rooms">Phòng chiếu</Link>,
      },
      {
        key: "/admin/showtime",
        icon: <CalendarOutlined />,
        label: <Link to="/admin/showtime">Lịch chiếu</Link>,
      },
      {
        key: "/admin/reservations",
        icon: <ProfileOutlined />,
        label: <Link to="/admin/reservations">Đơn đặt</Link>,
      },
      {
        key: "/admin/users",
        icon: <UserOutlined />,
        label: <Link to="/admin/users">Tài khoản</Link>,
      },
      {
        key: "/admin/banner",
        icon: <PictureOutlined />,
        label: <Link to="/admin/banner">Banner</Link>,
      },
      {
        key: "/admin/news",
        icon: <ReadOutlined />,
        label: <Link to="/admin/news">Bài viết</Link>,
      },
    ],
    [],
  );

  const selected =
    items.find(
      (i) => typeof i?.key === "string" && pathname.startsWith(String(i.key)),
    )?.key ?? items[0]?.key;

  const siderWidth = 250;
  const headerHeight = 64;

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: headerHeight,
          zIndex: 1000,
          background: "#1677ff",
          padding: "0 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 2px 4px rgba(0,0,0,0.15)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img src={logo} alt="logo" style={{ height: 100 }} />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Dropdown
            trigger={["click"]}
            open={userMenuOpen}
            onOpenChange={setUserMenuOpen}
            menu={{
              items: [
                {
                  key: "change-password",
                  icon: <LockOutlined />,
                  label: "Đổi mật khẩu",
                },
              ],
              onClick: () => {
                setUserMenuOpen(false);
                setPasswordModalOpen(true);
              },
            }}
          >
            <div
              className={`flex items-center gap-3 cursor-pointer select-none rounded-full py-1 pl-1 pr-4 text-white ring-1 ring-white/25 transition-colors ${
                userMenuOpen ? "bg-white/25" : "bg-white/10 hover:bg-white/20"
              }`}
            >
              <Avatar
                size={40}
                icon={<UserOutlined />}
                style={{ backgroundColor: "#fff", color: "#1677ff" }}
              />
              <div className="flex flex-col leading-tight">
                <span className="text-xs text-white/80">Xin chào,</span>
                <span className="text-[15px] font-semibold max-w-[160px] truncate">
                  {displayName}
                </span>
              </div>
              <DownOutlined
                style={{
                  fontSize: 11,
                  opacity: 0.85,
                  transition: "transform 0.2s",
                  transform: userMenuOpen ? "rotate(180deg)" : "none",
                }}
              />
            </div>
          </Dropdown>
        </div>
      </Header>

      <Modal
        title="Đổi mật khẩu"
        open={passwordModalOpen}
        footer={null}
        onCancel={() => setPasswordModalOpen(false)}
        destroyOnHidden
      >
        <ChangePasswordForm onSuccess={() => setPasswordModalOpen(false)} />
      </Modal>

      <Sider
        width={siderWidth}
        style={{
          position: "fixed",
          top: headerHeight,
          left: 0,
          height: `calc(100vh - ${headerHeight}px)`,
          overflow: "auto",
        }}
      >
        <div
          style={{ display: "flex", flexDirection: "column", height: "100%" }}
        >
          <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
            <Menu
              theme="dark"
              mode="inline"
              selectedKeys={[String(selected)]}
              items={items}
              style={{ fontSize: "16px", fontWeight: "500", padding: "8px 0" }}
            />
          </div>

          <div
            style={{
              padding: "16px",
              borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            }}
          >
            <Button
              type="primary"
              danger
              block
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "16px",
                fontWeight: "500",
              }}
            >
              Đăng xuất
            </Button>
          </div>
        </div>
      </Sider>

      <Layout style={{ marginLeft: siderWidth, marginTop: headerHeight }}>
        <Content
          style={{
            margin: 20,
            padding: 24,
            background: "#fff",
            borderRadius: 8,
            minHeight: `calc(100vh - ${headerHeight + 40}px)`,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};
export default AdminLayout;
