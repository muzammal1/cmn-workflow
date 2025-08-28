import React, { useState } from 'react';
import { Clipboard, Check } from 'lucide-react';

interface EquipmentItem {
  id: string;
  name: string;
  description: string;
  selected: boolean;
}

interface EquipmentPageProps {
  onEquipmentSelected: (selectedEquipment: EquipmentItem[]) => void;
}

export const EquipmentPage: React.FC<EquipmentPageProps> = ({ onEquipmentSelected }) => {
  const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>([
    {
      id: 'wheelchair_standard',
      name: 'Standard Wheelchair',
      description: 'Manual wheelchair for basic mobility needs',
      selected: false
    },
    {
      id: 'wheelchair_power',
      name: 'Power Wheelchair',
      description: 'Electric-powered wheelchair for users with limited upper body strength',
      selected: false
    },
    {
      id: 'walker',
      name: 'Walker',
      description: 'Walking aid for improved stability and balance',
      selected: false
    },
    // Add more equipment options as needed
  ]);

  const handleEquipmentToggle = (equipmentId: string) => {
    const updatedList = equipmentList.map(item => 
      item.id === equipmentId ? { ...item, selected: !item.selected } : item
    );
    setEquipmentList(updatedList);
    onEquipmentSelected(updatedList.filter(item => item.selected));
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center space-x-3 mb-6">
        <Clipboard className="h-8 w-8 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Equipment Selection</h2>
          <p className="text-gray-600">Select the required equipment components</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {equipmentList.map(item => (
          <div
            key={item.id}
            className={`p-4 border rounded-lg cursor-pointer transition-all ${
              item.selected 
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
            onClick={() => handleEquipmentToggle(item.id)}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-medium text-gray-900">{item.name}</h3>
                <p className="text-sm text-gray-600 mt-1">{item.description}</p>
              </div>
              {item.selected && (
                <Check className="h-5 w-5 text-blue-600" />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
