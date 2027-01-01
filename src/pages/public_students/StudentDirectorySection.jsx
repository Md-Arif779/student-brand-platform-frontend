
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  RefreshCw,
  GraduationCap,
  MapPin,
  Star,
  Users,
  ArrowRight,
  UserRound,
  AlertCircle,
} from "lucide-react";
import api from "../../api/axios";

// Convert backend media paths into complete image URLs
const getImageUrl = (path) => {
  if (!path) return null;

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const baseURL =
    api.defaults.baseURL || "http://127.0.0.1:8000/api/v1";

  try {
    return new URL(path, baseURL).href;
  } catch (error) {
    console.error("Invalid student image URL:", error);
    return null;
  }
};

function StudentDirectorySection() {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // Correct backend endpoint
      const response = await api.get("/student/public/");

      const data = response.data;

      if (Array.isArray(data)) {
        setStudents(data);
      } else if (Array.isArray(data?.results)) {
        setStudents(data.results);
      } else {
        setStudents([]);
      }
    } catch (err) {
      console.error("Student directory API error:", err);
      console.error("API response:", err.response?.data);

      setError(
        err.response?.data?.detail ||
          err.message ||
          "Unable to load students. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Search students by name, university or department
  const filteredStudents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return students;

    return students.filter((student) => {
      const name = student.full_name || "";
      const university = student.university_name || "";
      const department = student.department || "";

      return (
        name.toLowerCase().includes(query) ||
        university.toLowerCase().includes(query) ||
        department.toLowerCase().includes(query)
      );
    });
  }, [students, searchTerm]);

  return (
    <section className="bg-[#F8F9F6] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Section Header */}
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#C6F36B]/30 px-4 py-2 text-sm font-semibold text-[#26351B]">
            <Users size={16} />
            ReachKet Student Community
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-[#101C2C] sm:text-4xl">
            Discover Student Talent
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">
            Explore verified students, discover their skills and connect
            with emerging talent from universities.
          </p>
        </div>

        {/* Search and Student Count */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, university or department..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-sm outline-none transition focus:border-[#9BCB45] focus:ring-2 focus:ring-[#C6F36B]/30"
            />
          </div>

          <div className="text-sm font-medium text-gray-500">
            {loading
              ? "Loading students..."
              : `${filteredStudents.length} students found`}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-gray-100 bg-white p-6"
              >
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-gray-200" />
                  <div className="flex-1">
                    <div className="mb-3 h-4 w-32 rounded bg-gray-200" />
                    <div className="h-3 w-24 rounded bg-gray-100" />
                  </div>
                </div>

                <div className="mt-6 h-3 w-full rounded bg-gray-100" />
                <div className="mt-3 h-3 w-2/3 rounded bg-gray-100" />
                <div className="mt-6 h-10 rounded-lg bg-gray-100" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-white px-6 py-12 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertCircle size={27} />
            </div>

            <h3 className="text-lg font-bold text-[#101C2C]">
              Unable to load students
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchStudents}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#101C2C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263B55]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredStudents.length === 0 && (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              {searchTerm ? (
                <Search size={28} />
              ) : (
                <GraduationCap size={30} />
              )}
            </div>

            <h3 className="text-xl font-bold text-[#101C2C]">
              {searchTerm
                ? "No matching students found"
                : "No students available yet"}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {searchTerm
                ? "Try searching with another name, university or department."
                : "Verified student profiles will appear here."}
            </p>

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="mt-5 text-sm font-semibold text-[#567C20] hover:underline"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {/* Student Cards */}
        {!loading && !error && filteredStudents.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredStudents.map((student) => {
              const imageUrl = getImageUrl(student.profile_photo);

              return (
                <article
                  key={student.id}
                  className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#C6F36B] hover:shadow-lg"
                >
                  {/* Student Information */}
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#C6F36B] bg-gray-100">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={student.full_name || "Student"}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-gray-400">
                          <UserRound size={30} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-bold text-[#101C2C]">
                        {student.full_name || "Unnamed Student"}
                      </h3>

                      <div className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                        <GraduationCap
                          size={15}
                          className="shrink-0 text-[#789C36]"
                        />
                        <span className="truncate">
                          {student.university_name || "University not specified"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Department */}
                  <div className="mt-6 min-h-[44px]">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Department
                    </p>

                    <p className="text-sm font-medium text-gray-700">
                      {student.department || "Not specified"}
                    </p>
                  </div>

                  {/* Rating */}
                  <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4">
                    <Star
                      size={17}
                      className="fill-amber-400 text-amber-400"
                    />

                    {student.rating !== null &&
                    student.rating !== undefined ? (
                      <span className="text-sm font-semibold text-gray-700">
                        {student.rating}
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400">
                        No ratings yet
                      </span>
                    )}

                    <span className="ml-auto rounded-full bg-[#C6F36B]/25 px-3 py-1 text-xs font-semibold text-[#45651D]">
                      Verified Student
                    </span>
                  </div>

                  {/* View Profile */}
                  <Link
                    to={`/students/${student.id}`}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#101C2C] px-5 py-3 text-sm font-semibold text-white transition group-hover:bg-[#263B55]"
                  >
                    View Profile
                    <ArrowRight size={16} />
                  </Link>
                </article>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}

export default StudentDirectorySection;
