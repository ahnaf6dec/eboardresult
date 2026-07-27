import React from 'react';
import { isMarksVisible, useMarksConfig } from '../lib/marks';
import type { ResultRecord, SubjectGrade } from '../types/results';
type ResultDisplayProps = {
  record: ResultRecord;
};
export function ResultDisplay({ record }: ResultDisplayProps) {
  const marksConfig = useMarksConfig();
  const canShowMarks = isMarksVisible(marksConfig);
  return (
    <div className="space-y-6">
      <section className="overflow-x-auto" aria-labelledby="student-summary">
        <table className="w-full min-w-[680px] border border-slate-300 text-left text-[13px]">
          <caption id="student-summary" className="sr-only">
            Student information summary
          </caption>
          <thead>
            <tr>
              <th
                colSpan={4}
                className="bg-[#10a35e] px-3 py-2 font-bold text-white">
                
                Student Information Summary
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-300">
            <SummaryRow
              label="Roll No"
              value={record.roll}
              secondLabel="Registration No"
              secondValue="(Not shown)" />
            

            <SummaryRow label="Name of Student" value={record.studentName} />
            <SummaryRow label="Father's Name" value={record.fatherName} />
            <SummaryRow label="Mother's Name" value={record.motherName} />
            <SummaryRow
              label="Board"
              value={record.board}
              secondLabel="Session"
              secondValue={record.session} />
            

            <SummaryRow
              label="Group"
              value={record.group}
              secondLabel={`Type: ${record.resultType}`}
              secondValue={`Gender: ${record.gender}`} />
            

            <SummaryRow
              label="Result"
              value={`GPA=${record.gpa}`}
              secondLabel="Date of Birth"
              secondValue={record.dateOfBirth}
              strong />
            

            <SummaryRow label="Name of Institute" value={record.institute} />
          </tbody>
        </table>
      </section>

      <GradeTable title="Subject-wise Grade/Marks" grades={record.subjects} showMarks={canShowMarks} />
      {record.continuousAssessments.length > 0 &&
      <GradeTable
        title="Subject-wise Grade/Marks for Continuous Assessment"
        grades={record.continuousAssessments}
        showMarks={canShowMarks} />

      }
    </div>);

}
type SummaryRowProps = {
  label: string;
  value: string;
  secondLabel?: string;
  secondValue?: string;
  strong?: boolean;
};
function SummaryRow({
  label,
  value,
  secondLabel,
  secondValue,
  strong
}: SummaryRowProps) {
  if (!secondLabel || !secondValue) {
    return (
      <tr>
        <td className="w-1/5 bg-slate-50 px-3 py-2 text-[#555]">{label}</td>
        <td
          colSpan={3}
          className={`px-3 py-2 font-medium text-black ${strong ? 'font-bold' : ''}`}>
          
          {value}
        </td>
      </tr>);

  }
  return (
    <tr>
      <td className="w-1/5 bg-slate-50 px-3 py-2 text-[#555]">{label}</td>
      <td
        className={`w-[30%] px-3 py-2 font-medium text-black ${strong ? 'font-bold' : ''}`}>
        
        {value}
      </td>
      <td className="w-1/5 bg-slate-50 px-3 py-2 text-[#555]">{secondLabel}</td>
      <td className="w-[30%] px-3 py-2 font-medium text-black">
        {secondValue}
      </td>
    </tr>);

}
type GradeTableProps = {
  title: string;
  grades: SubjectGrade[];
  showMarks: boolean;
};
function GradeTable({ title, grades, showMarks }: GradeTableProps) {
  const canShowMarks = showMarks && grades.some((subject) => typeof subject.marks === 'number' && subject.showMarks !== false);
  
  // Group subjects by name
  const groupedByName: Record<string, SubjectGrade[]> = {};
  grades.forEach((subject) => {
    if (!groupedByName[subject.name]) {
      groupedByName[subject.name] = [];
    }
    groupedByName[subject.name].push(subject);
  });

  // Create rows from groups, maintaining order
  const displayRows = Object.entries(groupedByName).map(([name, subjects]) => {
    const firstSubject = subjects[0];
    const totalMarks = subjects.reduce((sum, s) => {
      return sum + (typeof s.marks === 'number' && s.showMarks !== false ? s.marks : 0);
    }, 0);
    const hasMarks = totalMarks > 0;
    
    return {
      codes: subjects.map(s => s.code),
      name: firstSubject.name,
      marks: hasMarks ? totalMarks : undefined,
      grade: firstSubject.grade,
      showMarks: canShowMarks && hasMarks
    };
  });

  return (
    <section>
      <h2 className="mb-3 text-center text-[15px] font-medium text-[#222]">
        {title}
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border border-slate-300 text-left text-[13px]">
          <thead className="bg-[#10a35e] text-white">
            <tr>
              <th className="w-16 px-3 py-2">Code</th>
              <th className="flex-1 px-3 py-2">Subject Name</th>
              {canShowMarks && <th className="w-20 px-3 py-2">Marks</th>}
              <th className="w-16 px-3 py-2">Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {displayRows.map((row, index) => (
              <tr
                key={row.name}
                className={index % 2 === 0 ? 'bg-slate-50' : 'bg-white'}>
                
                <td className="px-3 py-2 font-medium text-center">
                  <div className="flex flex-col items-center gap-1">
                    {row.codes.map((code) => (
                      <div key={code}>{code}</div>
                    ))}
                  </div>
                </td>
                <td className="px-3 py-2">{row.name}</td>
                {canShowMarks &&
                  <td  style={{textAlign:'center'}} className="px-3 py-2  font-medium">
                    {row.showMarks ? row.marks : ''}
                  </td>
                }
                <td className="px-3 py-2 font-bold">
                  {row.grade}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>);

}