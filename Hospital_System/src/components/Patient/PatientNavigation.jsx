
import React from 'react';
import {
  Home,
  Calendar,
  FilePlus2,
  FlaskConical,
} from 'lucide-react';

export default function PatientNavigation({ activeTab, setActiveTab }) {

  const tabs = [
    { id: 'overview', label: 'الرئيسية والملخص', icon: Home },
    { id: 'appointments', label: 'مواعيدي', icon: Calendar },
    { id: 'records', label: 'الملف الطبي والروشتات', icon: FilePlus2 },
    // { id: 'labs', label: 'التحاليل والأشعة', icon: FlaskConical },
  ];

  return (
    <nav className="mt-10 border-b border-slate-200">

      <ul className="flex flex-wrap items-center gap-7 sm:gap-9">

        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <li key={tab.id}>
              <button
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 pb-3.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-primary'
                    : 'text-slate-500 hover:text-dark'
                }`}
              >
                <Icon className="h-4 w-4" />

                <span>{tab.label}</span>

                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-primary" />
                )}

              </button>
            </li>
          );
        })}

      </ul>

    </nav>
  );
}
