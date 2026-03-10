import { Layout } from "../components/Layout";
import { useNavigate } from "react-router";
import { Search, PawPrint, ArrowRight, Filter } from "lucide-react";
import { patients } from "../data/store";
import { useState } from "react";
import { Link } from "react-router";
import { Plus } from "lucide-react";

export default function Patients() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredPatients = patients.filter(
    (patient) =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.species.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout title="Patients">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-[#5E6C84]" />
          <input
            type="text"
            placeholder="Search by name, owner, or species..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-[#DFE1E6] rounded focus:outline-none focus:border-[#0052CC] text-xs"
          />
        </div>
        <div className="flex items-center gap-2">

          <div className="flex items-center gap-2">
            {/* Register Patient Button */}
            <Link
              to="/patients/register"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0052CC] text-white rounded hover:bg-[#0747A6] transition-all text-xs font-medium shadow-sm hover:shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Patient</span>
            </Link>
          </div>
        </div>

      </div>

      <div className="bg-white rounded border border-[#DFE1E6] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#DFE1E6]">
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  No
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  HN
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Patient Name
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Species / Breed
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Age
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Weight
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Owner
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Registered Date
                </th>
                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center">
                    <div className="w-10 h-10 bg-[#F4F5F7] rounded-full flex items-center justify-center mx-auto mb-2">
                      <PawPrint className="w-5 h-5 text-[#5E6C84]" />
                    </div>
                    <p className="text-[#172B4D] font-medium text-xs">
                      {searchTerm ? "No results found" : "No patients registered"}
                    </p>
                    <p className="text-[10px] text-[#5E6C84] mt-0.5">
                      {searchTerm ? "Try a different search term" : "Start by registering a new patient"}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredPatients.map((patient, index) => (
                  <tr
                    key={patient.id}
                    className="border-b border-[#DFE1E6] hover:bg-[#F4F5F7] transition-colors cursor-pointer group"
                    onClick={() => navigate(`/patients/${patient.id}`)}
                  >
                    <td className="px-4 py-3 text-[11px] text-[#172B4D]">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[11px] font-medium text-[#0052CC]">
                        {patient.hn}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">

                        <p className="text-[11px] font-medium text-[#172B4D]">
                          {patient.name}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-[11px] text-[#172B4D]">{patient.species}</span>
                        <span className="text-[9px] text-[#5E6C84]">{patient.breed}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#172B4D]">
                      {patient.age} {patient.age === 1 ? "year" : "years"}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#172B4D]">
                      {patient.weight} kg
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="text-[11px] text-[#172B4D]">{patient.ownerName}</span>
                        <span className="text-[9px] text-[#5E6C84]">{patient.ownerPhone}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-[#5E6C84]">
                      {new Date(patient.registeredDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric"
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <button className="w-8 h-8 flex items-center justify-center text-[#0052CC] hover:text-[#0747A6] hover:bg-[#DEEBFF] rounded-full transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-4 py-2 border-t border-[#DFE1E6] bg-[#F4F5F7]">
          <p className="text-[10px] text-[#5E6C84]">
            Showing {filteredPatients.length} of {patients.length} patients
          </p>
        </div>
      </div>
    </Layout>
  );
}
