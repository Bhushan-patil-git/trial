import { NavLink } from 'react-router-dom';

interface SubNavItem {
  to: string;
  label: string;
  end?: boolean;
}

interface ModuleSubNavProps {
  title: string;
  subtitle?: string;
  items: SubNavItem[];
}

export function ModuleSubNav({ title, subtitle, items }: ModuleSubNavProps) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="text-slate-500">{subtitle}</p>}
      </div>
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit flex-wrap">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}
