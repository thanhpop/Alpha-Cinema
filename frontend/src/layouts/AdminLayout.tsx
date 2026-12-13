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
import { useAuth } from "@/context/useAuth";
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
    <Layout className="!min-h-screen">
      <Header
        className="!fixed !top-0 !left-0 !right-0 !z-[1000] !bg-[#03599d] !px-5 !py-0 !flex !justify-between !items-center !shadow-[0_2px_4px_rgba(0,0,0,0.15)]"
        style={{ height: headerHeight }}
      >
        <div className="flex items-center gap-3">
          <img src={logo} alt="logo" className="h-[100px]" />
        </div>

        <div className="flex items-center gap-3">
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
                className="!bg-white !text-[#03599d]"
              />
              <div className="flex items-baseline gap-1 leading-tight whitespace-nowrap">
                <span className="text-[15px] text-white/80">Xin chào,</span>
                <span className="text-[15px] font-semibold max-w-[160px] truncate">
                  {displayName}
                </span>
              </div>
              <DownOutlined
                className="!text-[11px] !opacity-85 ![transition:transform_0.2s]"
                style={{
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
        className="!fixed !left-0 !overflow-auto"
        style={{
          top: headerHeight,
          height: `calc(100vh - ${headerHeight}px)`,
        }}
      >
        <div className="flex flex-col h-full">
          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            <Menu
              theme="dark"
              mode="inline"
              selectedKeys={[String(selected)]}
              items={items}
              className="!text-[16px] !font-medium !py-2 !px-0"
            />
          </div>

          <div className="p-4 border-t border-t-[rgba(255,255,255,0.1)]">
            <Button
              type="primary"
              danger
              block
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              className="!flex !items-center !justify-center !text-[16px] !font-medium"
            >
              Đăng xuất
            </Button>
          </div>
        </div>
      </Sider>

      <Layout style={{ marginLeft: siderWidth, marginTop: headerHeight }}>
        <Content
          className="!m-5 !p-6 !bg-white !rounded-lg"
          style={{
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
