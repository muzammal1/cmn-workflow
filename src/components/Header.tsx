import React from 'react';
import { Activity, Shield, Users } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-lg border-b border-blue-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Activity className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">NPL Home Medical</h1>
              <p className="text-sm text-gray-600">AI-Powered Data Entry System</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 text-emerald-600">
              <Shield className="h-5 w-5" />
              <span className="text-sm font-medium">HIPAA Compliant</span>
            </div>
            <div className="flex items-center space-x-2 text-blue-600">
              <Users className="h-5 w-5" />
              <span className="text-sm font-medium">Sales Team Portal</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};