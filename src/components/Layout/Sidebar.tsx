import { NavLink } from 'react-router-dom';
import {
  FileSpreadsheet,
  LayoutTemplate,
  Grid3X3,
  Printer,
  CheckCircle2,
  School,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: FileSpreadsheet, label: '导入清单' },
  { path: '/template', icon: LayoutTemplate, label: '标签模板' },
  { path: '/preview', icon: Grid3X3, label: '批量预览' },
  { path: '/print', icon: Printer, label: '打印队列' },
  { path: '/verify', icon: CheckCircle2, label: '结果校验' },
];

export const Sidebar = () => {
  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-slate-900 text-white flex flex-col z-50">
      <div className="p-5 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
            <School className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">资产标签系统</h1>
            <p className="text-xs text-slate-400">固定资产管理</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                    isActive
                      ? 'bg-teal-600 text-white shadow-lg shadow-teal-600/30'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  )
                }
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="bg-slate-800 rounded-lg p-3">
          <p className="text-xs text-slate-400 mb-1">当前操作员</p>
          <p className="text-sm font-medium">系统管理员</p>
        </div>
      </div>
    </aside>
  );
};
