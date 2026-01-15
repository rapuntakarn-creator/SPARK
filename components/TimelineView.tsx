import React from 'react';
import { Calendar, Target, Award, Video } from 'lucide-react';
import { TimelinePhase } from '../types';

interface TimelineViewProps {
  customData: TimelinePhase[];
}

export const TimelineView: React.FC<TimelineViewProps> = ({ customData }) => {
  return (
    <div className="pb-24 px-4 pt-6 max-w-xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Timeline 2026</h1>
        <p className="text-gray-500 text-sm mt-1 font-medium">แผนงานที่ปรับแต่งตามเงื่อนไขของคุณ</p>
      </div>

      <div className="space-y-8 relative">
        <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-gray-200 -z-10" />
        
        {customData.map((phase, index) => (
          <div key={index} className="relative pl-12">
            <div className={`absolute left-0 w-8 h-8 rounded-full border-4 border-white shadow-md z-10 flex items-center justify-center ${
              index === 0 ? 'bg-red-500' : 
              index === 1 ? 'bg-orange-500' :
              index === 2 ? 'bg-yellow-500' : 'bg-green-500'
            }`}>
              <span className="text-[10px] text-white font-bold">{index + 1}</span>
            </div>

            <div className={`bg-white rounded-3xl shadow-sm border p-6 transition-all hover:shadow-md border-gray-100`}>
              <div className="flex items-center gap-2 mb-4">
                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${phase.color}`}>
                  {phase.period}
                </div>
              </div>
              
              <div className="space-y-5">
                <div>
                  <h4 className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    <Target size={12} /> Key Focus
                  </h4>
                  <p className="font-bold text-gray-900 text-base leading-snug">{phase.focus}</p>
                </div>

                <div className="bg-gray-50 rounded-2xl p-4">
                  <h4 className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    <Video size={12} /> Deliverables
                  </h4>
                  <ul className="space-y-2">
                    {phase.outputs.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700 font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                   <h4 className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    <Award size={12} /> Expected Outcomes
                  </h4>
                   <div className="flex flex-wrap gap-2">
                      {phase.outcomes.map((item, i) => (
                        <span key={i} className="px-3 py-1 bg-white border border-gray-100 rounded-lg shadow-sm text-xs font-bold text-gray-600">
                          {item}
                        </span>
                      ))}
                   </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};