/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Building2, 
  FilePlus, 
  FileEdit, 
  ShieldCheck, 
  QrCode, 
  RefreshCw, 
  CheckCircle2,
  ChevronDown,
  Info,
  ChevronLeft,
  ChevronRight,
  LogIn,
  Circle,
  Users,
  UserCheck,
  Loader2,
  CircleDot,
  PlayCircle,
  CircleDashed
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_SCHOOLS, MOCK_TEACHER_SCHOOLS } from './constants';
import { Status, SchoolProgress } from './types';

type StepStatus = 'DONE' | 'PENDING' | 'LOCKED';

const StepIcon = ({ status, type }: { status: StepStatus, type: 'early' | 'late' }) => {
  if (status === 'LOCKED') return <Circle size={14} className="text-gray-100 mx-auto" />;
  if (status === 'PENDING') return (
    <CircleDashed 
      size={16} 
      className={`mx-auto ${type === 'early' ? 'text-blue-500' : 'text-orange-500'}`} 
    />
  );
  
  return type === 'early' ? (
    <CheckCircle2 size={16} className="text-[#2b4c99] mx-auto" />
  ) : (
    <CheckCircle2 size={16} className="text-[#f27d26] mx-auto" />
  );
};

const getEarlyYearSteps = (status: Status): StepStatus[] => {
  const steps: StepStatus[] = ['LOCKED', 'LOCKED', 'LOCKED', 'LOCKED'];
  
  if (status === 'CHƯA BẮT ĐẦU') {
    steps[0] = 'PENDING';
  } else if (status === 'CHỜ KÝ DUYỆT') {
    steps[0] = 'DONE';
    steps[1] = 'PENDING';
  } else if (status === 'CHỜ ĐÓNG DẤU') {
    steps[0] = 'DONE';
    steps[1] = 'DONE';
    steps[2] = 'PENDING';
  } else if (status === 'CHỜ CẤP MÃ') {
    steps[0] = 'DONE';
    steps[1] = 'DONE';
    steps[2] = 'DONE';
    steps[3] = 'PENDING';
  } else if (status === 'HOÀN THÀNH') {
    steps[0] = 'DONE';
    steps[1] = 'DONE';
    steps[2] = 'DONE';
    steps[3] = 'DONE';
  }
  return steps;
};

const getLateYearSteps = (status: Status, earlyYearStatus: Status): StepStatus[] => {
  if (earlyYearStatus !== 'HOÀN THÀNH') {
    return ['LOCKED', 'LOCKED', 'LOCKED'];
  }

  const steps: StepStatus[] = ['LOCKED', 'LOCKED', 'LOCKED'];
  if (status === 'CHƯA BẮT ĐẦU') {
    steps[0] = 'PENDING';
  } else if (status === 'CHỜ KÝ DUYỆT') {
    steps[0] = 'DONE';
    steps[1] = 'PENDING';
  } else if (status === 'CHỜ ĐÓNG DẤU') {
    steps[0] = 'DONE';
    steps[1] = 'DONE';
    steps[2] = 'PENDING';
  } else if (status === 'HOÀN THÀNH') {
    steps[0] = 'DONE';
    steps[1] = 'DONE';
    steps[2] = 'DONE';
  }
  return steps;
};

const getSchoolStatusText = (school: SchoolProgress, registerType: 'STUDENT' | 'TEACHER'): string => {
  const { earlyYearStatus, lateYearStatus } = school;
  const typeText = registerType === 'STUDENT' ? 'học sinh' : 'giáo viên';

  if (earlyYearStatus === 'CHƯA BẮT ĐẦU') return 'Trạng thái: Chưa thực hiện';
  if (earlyYearStatus === 'CHỜ KÝ DUYỆT') return 'Trạng thái: Chờ ký duyệt ban hành sổ đầu năm';
  if (earlyYearStatus === 'CHỜ ĐÓNG DẤU') return 'Trạng thái: Chờ đóng dấu ban hành sổ đầu năm';
  if (earlyYearStatus === 'CHỜ CẤP MÃ') return 'Trạng thái: Chờ cấp mã số đăng bộ';
  
  if (earlyYearStatus === 'HOÀN THÀNH') {
    if (lateYearStatus === 'CHƯA BẮT ĐẦU') return 'Trạng thái: Đã hoàn thành các bước đầu năm, chờ đồng bộ dữ liệu cuối năm';
    if (lateYearStatus === 'CHỜ KÝ DUYỆT') return 'Trạng thái: Dữ liệu đã được đồng bộ, chờ ký duyệt cuối năm (sau ngày 31/5)';
    if (lateYearStatus === 'CHỜ ĐÓNG DẤU') return 'Trạng thái: Hiệu trưởng đã ký duyệt dữ liệu, chờ đóng dấu chốt sổ cuối năm';
    if (lateYearStatus === 'HOÀN THÀNH') return `Trạng thái: Đã hoàn thành Sổ đăng bộ ${typeText} năm học 2025 - 2026`;
  }

  return 'Trạng thái: Chưa xác định';
};

export default function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('');
  const [loginSearchTerm, setLoginSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [registerType, setRegisterType] = useState<'STUDENT' | 'TEACHER'>('STUDENT');
  const [hoveredSchool, setHoveredSchool] = useState<{ id: string, text: string, x: number, y: number } | null>(null);
  const itemsPerPage = 10;

  const currentMockData = useMemo(() => {
    return registerType === 'STUDENT' ? MOCK_SCHOOLS : MOCK_TEACHER_SCHOOLS;
  }, [registerType]);

  const filteredSchools = useMemo(() => {
    return currentMockData.filter(school => 
      school.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      school.id.includes(searchTerm)
    );
  }, [searchTerm, currentMockData]);

  const loginFilteredSchools = useMemo(() => {
    if (!loginSearchTerm) return [];
    return currentMockData.filter(school => 
      school.name.toLowerCase().includes(loginSearchTerm.toLowerCase()) ||
      school.id.includes(loginSearchTerm)
    ).slice(0, 5);
  }, [loginSearchTerm, currentMockData]);

  const totalPages = Math.ceil(filteredSchools.length / itemsPerPage);
  
  const paginatedSchools = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredSchools.slice(start, start + itemsPerPage);
  }, [filteredSchools, currentPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="min-h-screen lg:h-screen bg-gradient-to-br from-blue-50 via-indigo-50/60 to-orange-50/60 font-sans text-[#333] flex flex-col lg:overflow-hidden relative">
      {/* Decorative background blobs */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-100/50 to-transparent pointer-events-none -z-10"></div>
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-orange-300/20 blur-[100px] pointer-events-none -z-10"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] rounded-full bg-blue-400/15 blur-[120px] pointer-events-none -z-10"></div>

      {/* Header Area */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-blue-100 py-2 px-4 flex items-center justify-between shrink-0 z-20 shadow-sm border-t-4 border-t-[#2b4c99]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 lg:w-12 lg:h-12">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/2/20/Logo_S%E1%BB%9F_Gi%C3%A1o_d%E1%BB%A5c_v%C3%A0_%C4%90%C3%A0o_t%E1%BA%A1o_TP.HCM.png" 
              alt="Logo Sở GD&ĐT" 
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="text-[#1a1a1a] text-sm lg:text-base font-bold uppercase leading-tight">
              Sở Giáo dục và Đào tạo TP. Hồ Chí Minh
            </h1>
            <p className="text-[#2b4c99] text-[10px] font-bold uppercase tracking-wider mt-0.5">HỆ THỐNG QUẢN LÝ SỔ ĐĂNG BỘ</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <div className="text-right">
            <p className="text-[9px] text-gray-400 font-bold uppercase">Trạng thái hệ thống</p>
            <p className="text-[11px] font-bold text-emerald-500 flex items-center justify-end gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              Đang hoạt động
            </p>
          </div>
          <div className="w-px h-6 bg-gray-100"></div>
          <button className="flex items-center gap-1.5 text-gray-500 hover:text-[#f27d26] transition-colors">
            <Info size={16} />
            <span className="text-[11px] font-bold uppercase">Hướng dẫn</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden relative p-3 lg:p-4 gap-4">
        
        {/* Dashboard Section (Main) */}
        <section className="flex-1 flex flex-col min-w-0">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm border-2 border-blue-200/60 flex flex-col h-auto lg:h-full overflow-hidden"
          >
            {/* Dashboard Header */}
            <div className="p-3 lg:p-4 border-b border-blue-100 bg-gradient-to-r from-blue-100/80 via-indigo-50/50 to-white sticky top-0 z-10">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#2b4c99] to-indigo-600 text-white shadow-md shadow-blue-900/20 rounded-xl flex items-center justify-center shrink-0">
                    <Building2 size={22} />
                  </div>
                  <div>
                    <h2 className="text-[#2b4c99] text-sm lg:text-base font-bold uppercase tracking-tight leading-tight">
                      Tiến độ thực hiện sổ đăng bộ
                    </h2>
                    <p className="text-indigo-900 text-[11px] font-bold mt-0.5">Năm học 2025 - 2026</p>
                  </div>
                </div>

                {/* Toggle Switch moved to the right */}
                <div className="flex bg-blue-50/50 p-0.5 rounded-lg border border-blue-100 shadow-sm">
                  <button 
                    onClick={() => setRegisterType('STUDENT')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${
                      registerType === 'STUDENT' 
                        ? 'bg-white text-[#2b4c99] shadow-sm' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    <Users size={14} />
                    Sổ học sinh
                  </button>
                  <button 
                    onClick={() => setRegisterType('TEACHER')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${
                      registerType === 'TEACHER' 
                        ? 'bg-white text-[#2b4c99] shadow-sm' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    <UserCheck size={14} />
                    Sổ giáo viên
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="flex-1 flex flex-col overflow-hidden px-3 lg:px-4 pb-3 lg:px-4 pt-2 lg:pt-3">
              <div className="flex-1 overflow-hidden flex flex-col border border-blue-100 rounded-xl shadow-sm">
                <div className="overflow-auto custom-scrollbar flex-1">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 z-20 shadow-sm">
                      <tr className="bg-white text-gray-500 text-[9px] font-bold uppercase tracking-wider">
                        <th rowSpan={2} className="px-4 py-3 border-b-2 border-r border-blue-100 align-middle bg-slate-50 text-slate-700 w-1/3">
                          <div className="flex flex-col gap-1.5">
                            <span>Tên trường (Mã trường)</span>
                            <div className="relative group">
                              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-blue-400 group-focus-within:text-[#2b4c99] transition-colors" size={12} />
                              <input 
                                type="text" 
                                placeholder="Tìm kiếm..."
                                className="w-full pl-8 pr-3 py-1 bg-white border border-blue-100 rounded-lg text-[10px] font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#2b4c99] transition-all shadow-sm normal-case"
                                value={searchTerm}
                                onChange={(e) => {
                                  setSearchTerm(e.target.value);
                                  setCurrentPage(1);
                                }}
                              />
                            </div>
                          </div>
                        </th>
                        <th colSpan={4} className="px-2 py-3 border-b border-r border-blue-100 text-center bg-blue-50/80 text-blue-800">Đầu năm học</th>
                        <th colSpan={3} className="px-2 py-3 border-b border-blue-100 text-center bg-orange-50/80 text-orange-800">Cuối năm học</th>
                      </tr>
                      <tr className="bg-white text-gray-500 text-[8px] font-bold uppercase tracking-wider">
                        <th className="px-2 py-3 border-b-2 border-r border-blue-100 text-center bg-blue-50/80 text-blue-700">Khởi tạo</th>
                        <th className="px-2 py-3 border-b-2 border-r border-blue-100 text-center bg-blue-50/80 text-blue-700">Ký duyệt</th>
                        <th className="px-2 py-3 border-b-2 border-r border-blue-100 text-center bg-blue-50/80 text-blue-700">Đóng dấu</th>
                        <th className="px-2 py-3 border-b-2 border-r border-blue-100 text-center bg-blue-50/80 text-blue-700">Cấp mã</th>
                        <th className="px-2 py-3 border-b-2 border-r border-blue-100 text-center bg-orange-50/80 text-orange-700">Đồng bộ</th>
                        <th className="px-2 py-3 border-b-2 border-r border-blue-100 text-center bg-orange-50/80 text-orange-700">Ký duyệt</th>
                        <th className="px-2 py-3 border-b-2 border-blue-100 text-center bg-orange-50/80 text-orange-700">Đóng dấu</th>
                      </tr>
                    </thead>
                    <tbody className="text-[11px]">
                      {paginatedSchools.map((school) => {
                        const earlySteps = getEarlyYearSteps(school.earlyYearStatus);
                        const lateSteps = getLateYearSteps(school.lateYearStatus, school.earlyYearStatus);
                        const statusText = getSchoolStatusText(school, registerType);
                        
                        return (
                          <tr 
                            key={school.id} 
                            className="hover:bg-blue-50/50 transition-colors border-b border-blue-50 last:border-0 group relative"
                            onMouseEnter={(e) => {
                              setHoveredSchool({
                                id: school.id,
                                text: statusText,
                                x: e.clientX,
                                y: e.clientY
                              });
                            }}
                            onMouseMove={(e) => {
                              if (hoveredSchool?.id === school.id) {
                                setHoveredSchool({
                                  ...hoveredSchool,
                                  x: e.clientX,
                                  y: e.clientY
                                });
                              }
                            }}
                            onMouseLeave={() => setHoveredSchool(null)}
                          >
                            <td className="px-4 py-2 font-medium text-gray-700 border-r border-blue-50 group-hover:text-blue-900">
                              <div className="flex flex-col justify-center min-h-[40px]">
                                <div className="truncate max-w-[300px]" title={school.name}>{school.name}</div>
                                <div className="font-mono text-gray-400 font-normal text-[10px]">({school.id})</div>
                              </div>
                            </td>
                            {earlySteps.map((status, i) => (
                              <td key={`early-${i}`} className="px-2 py-2 text-center border-r border-blue-50 bg-blue-50/20 group-hover:bg-blue-100/40 transition-colors">
                                <StepIcon status={status} type="early" />
                              </td>
                            ))}
                            {lateSteps.map((status, i) => (
                              <td key={`late-${i}`} className="px-2 py-2 text-center border-r border-blue-50 last:border-0 bg-orange-50/20 group-hover:bg-orange-100/40 transition-colors">
                                <StepIcon status={status} type="late" />
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="px-4 py-2.5 bg-white border-t border-blue-100 flex items-center justify-between">
                  <span className="text-[10px] text-gray-400 font-medium">
                    Trang {currentPage} / {totalPages}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button 
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-1.5 rounded-lg border border-gray-100 hover:bg-gray-50 disabled:opacity-30 transition-all"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button 
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="p-1.5 rounded-lg border border-gray-100 hover:bg-gray-50 disabled:opacity-30 transition-all"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="mt-3 flex items-start gap-2 text-orange-600 bg-orange-50/50 px-3 py-2 rounded-xl border border-orange-100/80 shadow-sm">
                <Info size={14} className="shrink-0 mt-0.5" />
                <p className="text-[11px] font-bold tracking-tight">Lưu ý: Các bước ký duyệt và đóng dấu cuối năm sẽ thực hiện sau ngày 31/5. Sau khi đã hoàn thành các bước đầu năm, Thầy Cô có thể thực hiện bước đồng bộ để kiểm tra dữ liệu trước, tuy nhiên sau ngày 31/5 vẫn phải đồng bộ lại một lần nữa để ký duyệt và đóng dấu chốt sổ cuối năm</p>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Login Card (Right Side) */}
        <aside className="w-full lg:w-[420px] flex flex-col shrink-0 h-auto lg:h-full">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-orange-300 hover:border-orange-400 hover:shadow-orange-100/50 transition-all duration-300 p-6 lg:p-8 relative overflow-hidden h-auto lg:h-full flex flex-col"
          >
            <div className="relative z-10 w-full flex-1 flex flex-col justify-center">
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-12 h-12 bg-gradient-to-br from-[#f27d26] to-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-500/20 mb-3">
                  <LogIn size={24} />
                </div>
                <h3 className="text-[#f27d26] text-lg lg:text-xl font-bold uppercase tracking-tight">Đăng nhập hệ thống</h3>
                <p className="text-gray-500 text-xs font-medium mt-1">Vui lòng chọn đơn vị để tiếp tục</p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1.5">Đơn vị giáo dục</label>
                  <div className="relative">
                    <div className="relative">
                      <input 
                        type="text"
                        placeholder="Nhập mã trường hoặc tên trường..."
                        className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 pr-10 text-xs text-gray-700 focus:outline-none focus:ring-4 focus:ring-orange-50 focus:border-[#f27d26] transition-all shadow-sm"
                        value={loginSearchTerm}
                        onChange={(e) => {
                          setLoginSearchTerm(e.target.value);
                          setShowDropdown(true);
                          setSelectedSchool('');
                        }}
                        onFocus={() => setShowDropdown(true)}
                        onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                      />
                      <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                    </div>

                    {/* Dropdown */}
                    {showDropdown && loginSearchTerm && (
                      <div className="absolute z-50 w-full mt-1.5 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden">
                        {loginFilteredSchools.length > 0 ? (
                          <ul className="max-h-52 overflow-y-auto py-1.5">
                            {loginFilteredSchools.map(school => (
                              <li 
                                key={school.id}
                                className="px-4 py-2 hover:bg-orange-50 cursor-pointer transition-colors border-b border-gray-50 last:border-0"
                                onClick={() => {
                                  setSelectedSchool(school.id);
                                  setLoginSearchTerm(`${school.name} (${school.id})`);
                                  setShowDropdown(false);
                                }}
                              >
                                <div className="font-bold text-xs text-gray-800">{school.name}</div>
                                <div className="text-[10px] text-gray-500 font-mono mt-0.5">{school.id}</div>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="px-4 py-2 text-xs text-gray-500 text-center">
                            Không tìm thấy trường học nào
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <button 
                  className="w-full bg-[#e66a1f] hover:bg-[#d45d1a] text-white font-bold py-2.5 rounded-xl shadow-md shadow-orange-500/20 transition-all text-xs uppercase tracking-wider flex items-center justify-center gap-2 disabled:bg-orange-200 disabled:text-orange-600 disabled:shadow-none disabled:cursor-not-allowed"
                  disabled={!selectedSchool}
                >
                  <LogIn size={16} />
                  Đăng nhập
                </button>

                <div className="pt-6 border-t border-gray-100 flex flex-col items-center gap-2">
                  <a href="#" className="text-blue-600 text-xs font-bold hover:underline flex items-center gap-1.5">
                    <Info size={14} />
                    Hỗ trợ kỹ thuật trực tuyến
                  </a>
                  <p className="text-[10px] text-gray-500 text-center leading-relaxed">
                    Hệ thống yêu cầu trình duyệt hiện đại để hoạt động tốt nhất.<br/>
                    Khuyến nghị sử dụng Chrome, Edge hoặc Safari.
                  </p>
                </div>
              </div>
            </div>

            {/* Copyright Footer */}
            <div className="relative z-10 mt-auto pt-6 text-center">
              <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">
                © 2026 Vietnam AI Solutions
              </p>
            </div>
          </motion.div>
        </aside>
      </main>

      {/* Floating Status Tooltip */}
      <AnimatePresence>
        {hoveredSchool && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            style={{ 
              position: 'fixed',
              left: hoveredSchool.x + 15,
              top: hoveredSchool.y + 15,
              zIndex: 9999,
              pointerEvents: 'none'
            }}
            className="bg-slate-900/95 backdrop-blur text-white px-3 py-2 rounded-lg shadow-xl border border-white/10 text-[11px] font-medium max-w-[300px]"
          >
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
              {hoveredSchool.text}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
