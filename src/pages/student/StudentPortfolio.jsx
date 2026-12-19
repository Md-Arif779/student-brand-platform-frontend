
import { useCallback, useEffect, useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Upload,
  Video,
  Star,
  Globe,
  X,
  FolderOpen,
  RefreshCw,
  FileText,
} from "lucide-react";



import api from "../../api/axios";

const PORTFOLIO_API = "/student/portfolio/";
const MEDIA_API = "/student/profile-media/";

const emptyForm = {
  title: "",
  description: "",
  project_url: "",
  technologies: "",
  is_featured: false,
  is_public: true,
  thumbnail: null,
  attachment: null,
};

const getMediaUrl = (url) => {
  if (!url) return "";

  if (url.startsWith("http")) return url;

  return `http://127.0.0.1:8000${url.startsWith("/") ? "" : "/"}${url}`;
};

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

function StudentPortfolio() {
  const [projects, setProjects] = useState([]);
  const [videoData, setVideoData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [videoFile, setVideoFile] = useState(null);
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoError, setVideoError] = useState("");

  const fetchPortfolio = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [portfolioResponse, mediaResponse] = await Promise.all([
        api.get(PORTFOLIO_API),
        api.get(MEDIA_API).catch((err) => {
          if (err.response?.status === 404) {
            return { data: { data: null } };
          }
          throw err;
        }),
      ]);

      const portfolioData =
        portfolioResponse.data?.data ||
        portfolioResponse.data?.results ||
        [];

      setProjects(Array.isArray(portfolioData) ? portfolioData : []);

      setVideoData(mediaResponse.data?.data || null);
    } catch (err) {
      console.error("Portfolio loading failed:", err);

      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to load your portfolio."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPortfolio();
  }, [fetchPortfolio]);

  const openCreateForm = () => {
    setEditingProject(null);
    setForm(emptyForm);
    setShowProjectForm(true);
    setError("");
    setSuccess("");
  };

  const openEditForm = (project) => {
    setEditingProject(project);

    setForm({
      title: project.title || "",
      description: project.description || "",
      project_url: project.project_url || "",
      technologies: Array.isArray(project.technologies)
        ? project.technologies.join(", ")
        : "",
      is_featured: project.is_featured || false,
      is_public: project.is_public ?? true,
      thumbnail: null,
      attachment: null,
    });

    setShowProjectForm(true);
    setError("");
    setSuccess("");
  };

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : type === "file"
          ? files?.[0] || null
          : value,
    }));
  };

  const closeProjectForm = () => {
    setShowProjectForm(false);
    setEditingProject(null);
    setForm(emptyForm);
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      formData.append("title", form.title.trim());
      formData.append("description", form.description.trim());
      formData.append("project_url", form.project_url.trim());

      const technologies = form.technologies
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      formData.append("technologies", JSON.stringify(technologies));
      formData.append("is_featured", String(form.is_featured));
      formData.append("is_public", String(form.is_public));

      if (form.thumbnail) {
        formData.append("thumbnail", form.thumbnail);
      }

      if (form.attachment) {
        formData.append("attachment", form.attachment);
      }

      if (editingProject) {
        await api.patch(
          `${PORTFOLIO_API}${editingProject.id}/`,
          formData
        );

        setSuccess("Portfolio project updated successfully.");
      } else {
        await api.post(PORTFOLIO_API, formData);

        setSuccess("Portfolio project added successfully.");
      }

      closeProjectForm();
      await fetchPortfolio();
    } catch (err) {
      console.error("Project save failed:", err);

      const data = err.response?.data;

      if (data && typeof data === "object") {
        const messages = Object.entries(data)
          .map(([key, value]) => {
            const message = Array.isArray(value)
              ? value.join(" ")
              : typeof value === "string"
              ? value
              : JSON.stringify(value);

            return `${key}: ${message}`;
          })
          .join(" | ");

        setError(messages || "Unable to save project.");
      } else {
        setError("Unable to save project. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"?`
    );

    if (!confirmed) return;

    setDeletingId(project.id);
    setError("");
    setSuccess("");

    try {
      await api.delete(`${PORTFOLIO_API}${project.id}/`);

      setProjects((prev) =>
        prev.filter((item) => item.id !== project.id)
      );

      setSuccess("Portfolio project deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to delete project."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleVideoUpload = async (e) => {
    e.preventDefault();

    if (!videoFile) {
      setVideoError("Please select an introduction video.");
      return;
    }

    setVideoUploading(true);
    setVideoError("");
    setSuccess("");

    try {
      const formData = new FormData();

      formData.append("introduction_video", videoFile);

      const response = await api.post(MEDIA_API, formData);

      setVideoData(response.data?.data || null);
      setVideoFile(null);

      e.target.reset();

      setSuccess(
        response.data?.message ||
        "Introduction video uploaded successfully."
      );
    } catch (err) {
      const data = err.response?.data;

      setVideoError(
        data?.introduction_video?.[0] ||
        data?.message ||
        data?.detail ||
        "Unable to upload introduction video."
      );
    } finally {
      setVideoUploading(false);
    }
  };

  const handleDeleteVideo = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to remove your introduction video?"
    );

    if (!confirmed) return;

    setVideoUploading(true);
    setVideoError("");

    try {
      await api.delete(MEDIA_API);

      setVideoData(null);
      setVideoFile(null);

      setSuccess("Introduction video removed successfully.");
    } catch (err) {
      setVideoError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to remove introduction video."
      );
    } finally {
      setVideoUploading(false);
    }
  };

  const featuredCount = projects.filter(
    (project) => project.is_featured
  ).length;

  const publicCount = projects.filter(
    (project) => project.is_public
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading your portfolio...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Student Account
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            My Portfolio
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Showcase your projects, experience and introduction video.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchPortfolio}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openCreateForm}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Project
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="flex items-start justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>
          <button onClick={() => setError("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <p>{success}</p>
          <button onClick={() => setSuccess("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Total Projects"
          value={projects.length}
          icon={<FolderOpen size={21} />}
        />

        <SummaryCard
          title="Featured Projects"
          value={featuredCount}
          icon={<Star size={21} />}
        />

        <SummaryCard
          title="Public Projects"
          value={publicCount}
          icon={<Globe size={21} />}
        />
      </div>

      {/* Project Form */}
      {showProjectForm && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {editingProject ? "Edit Project" : "Add New Project"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter your project information below.
              </p>
            </div>

            <button
              onClick={closeProjectForm}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleProjectSubmit} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Project Title *
                </label>

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  maxLength={200}
                  placeholder="e.g. Student Brand Marketplace"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Project Description *
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={5}
                  placeholder="Describe your project, your contribution and the outcome..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Project URL
                </label>

                <input
                  type="url"
                  name="project_url"
                  value={form.project_url}
                  onChange={handleChange}
                  placeholder="https://github.com/username/project"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Technologies
                </label>

                <input
                  name="technologies"
                  value={form.technologies}
                  onChange={handleChange}
                  placeholder="React, Django, Python, PostgreSQL"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-xs text-slate-400">
                  Separate technologies using commas.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Thumbnail Image
                </label>

                <input
                  type="file"
                  name="thumbnail"
                  accept="image/*"
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />

                {editingProject?.thumbnail && (
                  <p className="mt-2 text-xs text-slate-500">
                    Existing thumbnail will remain if no new image is selected.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Project Attachment
                </label>

                <input
                  type="file"
                  name="attachment"
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />

                {editingProject?.attachment && (
                  <p className="mt-2 text-xs text-slate-500">
                    Existing attachment will remain if no new file is selected.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-6 rounded-xl bg-slate-50 p-4">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  name="is_featured"
                  checked={form.is_featured}
                  onChange={handleChange}
                  className="h-4 w-4 accent-blue-600"
                />
                Featured Project
              </label>

              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  name="is_public"
                  checked={form.is_public}
                  onChange={handleChange}
                  className="h-4 w-4 accent-blue-600"
                />
                Public Project
              </label>
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={closeProjectForm}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingProject
                  ? "Update Project"
                  : "Save Project"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Projects */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            Portfolio Projects
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your technical and professional work.
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <FolderOpen className="mx-auto text-slate-300" size={45} />

            <h3 className="mt-4 text-lg font-bold text-slate-800">
              No Projects Added Yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Add your first project to showcase your abilities.
            </p>

            <button
              onClick={openCreateForm}
              className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Add Your First Project
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {project.thumbnail ? (
                  <img
                    src={getMediaUrl(project.thumbnail)}
                    alt={project.title}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-slate-100">
                    <FolderOpen size={42} className="text-slate-300" />
                  </div>
                )}

                <div className="space-y-4 p-5">
                  <div className="flex flex-wrap gap-2">
                    {project.is_featured && (
                      <span className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                        <Star size={12} />
                        Featured
                      </span>
                    )}

                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      project.is_public
                        ? "bg-green-50 text-green-700"
                        : "bg-slate-100 text-slate-600"
                    }`}>
                      {project.is_public ? "Public" : "Private"}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {project.title}
                    </h3>

                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                      {project.description}
                    </p>
                  </div>

                  {Array.isArray(project.technologies) &&
                    project.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {project.technologies.map((tech, index) => (
                          <span
                            key={`${tech}-${index}`}
                            className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                  <div className="space-y-2 border-t border-slate-100 pt-4">
                    {project.project_url && (
                      <a
                        href={project.project_url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                      >
                        <ExternalLink size={15} />
                        Visit Project
                      </a>
                    )}

                    {project.attachment && (
                      <a
                        href={getMediaUrl(project.attachment)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
                      >
                        <FileText size={15} />
                        View Attachment
                      </a>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-400">
                      {formatDate(project.created_at)}
                    </span>

                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditForm(project)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                        title="Edit project"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => handleDeleteProject(project)}
                        disabled={deletingId === project.id}
                        className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        title="Delete project"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Introduction Video */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <Video size={24} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Introduction Video
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Introduce yourself to brands and potential collaborators.
            </p>
          </div>
        </div>

        {videoError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {videoError}
          </div>
        )}

        {videoData?.introduction_video ? (
          <div className="space-y-5">
            <div className="overflow-hidden rounded-xl bg-black">
              <video
                src={getMediaUrl(videoData.introduction_video)}
                controls
                className="max-h-[450px] w-full"
              >
                Your browser does not support video playback.
              </video>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-800">
                  Introduction Video Uploaded
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {videoData.video_duration
                    ? `Duration: ${videoData.video_duration} seconds`
                    : "Video duration unavailable"}
                </p>
              </div>

              <button
                onClick={handleDeleteVideo}
                disabled={videoUploading}
                className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 size={16} />
                Remove Video
              </button>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <p className="mb-3 text-sm font-semibold text-slate-700">
                Replace Introduction Video
              </p>

              <VideoUploadForm
                onSubmit={handleVideoUpload}
                onFileChange={setVideoFile}
                uploading={videoUploading}
                videoFile={videoFile}
              />
            </div>
          </div>
        ) : (
          <VideoUploadForm
            onSubmit={handleVideoUpload}
            onFileChange={setVideoFile}
            uploading={videoUploading}
            videoFile={videoFile}
          />
        )}
      </section>
    </div>
  );
}

function SummaryCard({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function VideoUploadForm({
  onSubmit,
  onFileChange,
  uploading,
  videoFile,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center">
        <Upload className="mx-auto text-slate-400" size={35} />

        <p className="mt-3 font-semibold text-slate-800">
          Upload your introduction video
        </p>

        <p className="mt-2 text-xs text-slate-500">
          Supported formats: MP4, MOV, WEBM
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Maximum file size: 50 MB
        </p>

        <input
          type="file"
          accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
          onChange={(e) => onFileChange(e.target.files?.[0] || null)}
          className="mx-auto mt-5 block max-w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
        />

        {videoFile && (
          <p className="mt-3 break-all text-sm font-medium text-blue-700">
            Selected: {videoFile.name}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={!videoFile || uploading}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Upload size={17} />
          {uploading ? "Uploading..." : "Upload Video"}
        </button>
      </div>
    </form>
  );
}

export default StudentPortfolio;
