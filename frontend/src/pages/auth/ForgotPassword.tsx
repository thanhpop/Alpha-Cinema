import React, { useState } from "react";
import type { FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faArrowLeft,
  faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";
import { message, Input, Button } from "antd";
import { Link } from "react-router-dom";
import { authService } from "@/services/authService";
import { getErrorMessage } from "@/utils/getErrorMessage";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const gradientButtonClass =
  "!bg-[linear-gradient(to_right,#0a64a7_0%,#258dcf_51%,#3db1f3_100%)] !border-none !text-white !font-semibold !shadow-[0_4px_15px_rgba(37,141,207,0.3)]";

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const trimmedEmail = email.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      message.error("Vui lòng nhập email hợp lệ");
      return;
    }

    setSubmitting(true);
    try {
      const msg = await authService.forgotPassword(trimmedEmail);
      setSentMessage(
        msg || "Đã gửi hướng dẫn đặt lại mật khẩu. Vui lòng kiểm tra hộp thư.",
      );
    } catch (err) {
      message.error(getErrorMessage(err, "Gửi yêu cầu thất bại"));
    } finally {
      setSubmitting(false);
    }
  };

  const backToLoginLink = (
    <div className="text-center">
      <Link
        to="/login"
        className="text-sm font-medium !text-[#03599d] hover:underline"
      >
        <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
        Quay lại đăng nhập
      </Link>
    </div>
  );

  return (
    <div className="flex flex-col items-center justify-center py-10 px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-64px)]">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="px-8 pt-8 pb-2 text-center">
          <h1 className="text-2xl font-bold text-[#03599d] mb-2">
            QUÊN MẬT KHẨU
          </h1>
          {!sentMessage && (
            <p className="text-gray-500">
              Hệ thống sẽ gửi hướng dẫn đổi mật khẩu vào email bạn cung cấp.
            </p>
          )}
        </div>

        <div className="p-8 pt-4">
          {sentMessage ? (
            <div className="flex flex-col gap-5">
              <div className="flex flex-col items-center text-center gap-3">
                <FontAwesomeIcon
                  icon={faCircleCheck}
                  className="text-5xl text-green-500"
                />
                <p className="text-gray-700">{sentMessage}</p>
                <p className="text-sm text-gray-500">
                  Không nhận được email? Kiểm tra thư mục spam hoặc{" "}
                  <button
                    type="button"
                    onClick={() => setSentMessage(null)}
                    className="font-medium text-[#03599d] hover:underline cursor-pointer"
                  >
                    gửi lại yêu cầu
                  </button>
                  .
                </p>
              </div>
              {backToLoginLink}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <Input
                  size="large"
                  prefix={
                    <FontAwesomeIcon
                      icon={faEnvelope}
                      className="text-gray-400 mr-2"
                    />
                  }
                  placeholder="example@email.com"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="mt-4">
                <Button
                  htmlType="submit"
                  block
                  size="large"
                  loading={submitting}
                  className={`h-12 text-base hover:opacity-90 transition-opacity ${gradientButtonClass}`}
                >
                  GỬI YÊU CẦU
                </Button>
              </div>

              {backToLoginLink}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
