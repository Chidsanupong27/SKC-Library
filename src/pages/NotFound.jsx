import { Link } from "react-router-dom";
import AppShell from "../components/Layout/AppShell";

export default function NotFound() {
  return (
    <AppShell breadcrumb="Not found">
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <p className="font-mono text-5xl font-semibold text-teal-500">404</p>
        <p className="mt-3 text-[15px] text-muted">ไม่พบหน้านี้ในคลัง skill</p>
        <Link
          to="/"
          className="mt-6 rounded-md bg-teal-500 px-4 py-2 text-[13px] font-medium text-white hover:bg-teal-600"
        >
          กลับหน้าแรก
        </Link>
      </div>
    </AppShell>
  );
}
