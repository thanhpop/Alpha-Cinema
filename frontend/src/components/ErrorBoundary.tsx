import React from "react";
import { Button, Result } from "antd";

type Props = { children: React.ReactNode; resetKey?: unknown };
type State = { hasError: boolean };

export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Unhandled render error", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen flex items-center justify-center">
        <Result
          status="500"
          title="Đã xảy ra lỗi"
          subTitle="Trang gặp sự cố ngoài ý muốn. Vui lòng tải lại hoặc quay về trang chủ."
          extra={[
            <Button key="reload" onClick={() => window.location.reload()}>
              Tải lại
            </Button>,
            <Button key="home" type="primary" href="/">
              Về trang chủ
            </Button>,
          ]}
        />
      </div>
    );
  }
}
