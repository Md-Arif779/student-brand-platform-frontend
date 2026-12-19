
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import { API_ENDPOINTS } from "../../api/endpoints";

const SKILL_LEVELS = [
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
  "EXPERT",
];

const levelLabels = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
  EXPERT: "Expert",
};

const levelColors = {
  BEGINNER: "bg-slate-100 text-slate-700",
  INTERMEDIATE: "bg-blue-100 text-blue-700",
  ADVANCED: "bg-purple-100 text-purple-700",
  EXPERT: "bg-emerald-100 text-emerald-700",
};

const getResponseData = (response) => {
  return response?.data?.data ?? response?.data ?? null;
};

const normalizeSkill = (skill) => {
  if (typeof skill === "string") {
    return { name: skill, level: "BEGINNER" };
  }

  return {
    name: skill?.name || "",
    level: skill?.level || "BEGINNER",
  };
};

export default function StudentSkillsInterests() {
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [selectedInterestIds, setSelectedInterestIds] = useState([]);

  const [skillName, setSkillName] = useState("");
  const [skillLevel, setSkillLevel] = useState("BEGINNER");
  const [editingSkillIndex, setEditingSkillIndex] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [hasSavedData, setHasSavedData] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [interestSearch, setInterestSearch] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [skillsResponse, interestsResponse] = await Promise.all([
        api.get(API_ENDPOINTS.STUDENT.SKILLS_INTERESTS),
        api.get(API_ENDPOINTS.STUDENT.INTERESTS),
      ]);

      const skillsData = getResponseData(skillsResponse);
      const interestsData = getResponseData(interestsResponse);

      const savedSkills = Array.isArray(skillsData?.skills)
        ? skillsData.skills.map(normalizeSkill)
        : [];

      const savedInterests = Array.isArray(skillsData?.interests)
        ? skillsData.interests
        : [];

      const availableInterests = Array.isArray(interestsData)
        ? interestsData
        : Array.isArray(interestsData?.results)
          ? interestsData.results
          : [];

      setSkills(savedSkills);
      setInterests(availableInterests);

      // GET serializer returns selected interests as nested objects.
      // Derive selected IDs from those objects.
      setSelectedInterestIds(
        savedInterests
          .map((interest) => Number(interest.id))
          .filter((id) => Number.isFinite(id))
      );

      setHasSavedData(
        savedSkills.length > 0 || savedInterests.length > 0
      );
    } catch (err) {
      console.error("Skills & Interests loading error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load Skills & Interests. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredInterests = useMemo(() => {
    const search = interestSearch.trim().toLowerCase();

    if (!search) return interests;

    return interests.filter((interest) =>
      interest.name?.toLowerCase().includes(search)
    );
  }, [interests, interestSearch]);

  const addOrUpdateSkill = () => {
    const name = skillName.trim();

    if (!name) {
      setError("Please enter a skill name.");
      return;
    }

    const duplicate = skills.some(
      (skill, index) =>
        skill.name.toLowerCase() === name.toLowerCase() &&
        index !== editingSkillIndex
    );

    if (duplicate) {
      setError("This skill has already been added.");
      return;
    }

    const updatedSkill = {
      name,
      level: skillLevel,
    };

    if (editingSkillIndex !== null) {
      setSkills((previous) =>
        previous.map((skill, index) =>
          index === editingSkillIndex ? updatedSkill : skill
        )
      );
    } else {
      setSkills((previous) => [...previous, updatedSkill]);
    }

    resetSkillForm();
    setError("");
    setSuccess("");
  };

  const editSkill = (index) => {
    const skill = skills[index];

    setSkillName(skill.name);
    setSkillLevel(skill.level);
    setEditingSkillIndex(index);
    setError("");
    setSuccess("");
  };

  const removeSkill = (index) => {
    setSkills((previous) =>
      previous.filter((_, skillIndex) => skillIndex !== index)
    );

    if (editingSkillIndex === index) {
      resetSkillForm();
    } else if (
      editingSkillIndex !== null &&
      editingSkillIndex > index
    ) {
      setEditingSkillIndex((previous) => previous - 1);
    }

    setSuccess("");
  };

  const resetSkillForm = () => {
    setSkillName("");
    setSkillLevel("BEGINNER");
    setEditingSkillIndex(null);
  };

  const toggleInterest = (interestId) => {
    const id = Number(interestId);

    setSelectedInterestIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );

    setSuccess("");
  };

  const handleSave = async () => {
    setError("");
    setSuccess("");

    if (skills.some((skill) => !skill.name.trim())) {
      setError("Please remove or complete empty skill names.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        skills: skills.map((skill) => ({
          name: skill.name.trim(),
          level: skill.level,
        })),
        interest_ids: selectedInterestIds,
      };

      await api.put(
        API_ENDPOINTS.STUDENT.SKILLS_INTERESTS,
        payload
      );

      await fetchData();

      setIsEditing(false);
      setHasSavedData(true);
      setSuccess("Your Skills & Interests have been saved successfully.");
    } catch (err) {
      console.error("Skills & Interests save error:", err);

      const responseData = err.response?.data;

      setError(
        responseData?.message ||
          responseData?.detail ||
          (typeof responseData === "object"
            ? JSON.stringify(responseData)
            : "Unable to save your information. Please try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setSuccess("");
    setError("");
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-4 text-sm text-gray-500">
            Loading Skills & Interests...
          </p>
        </div>
      </div>
    );
  }

  const selectedInterests = interests.filter((interest) =>
    selectedInterestIds.includes(Number(interest.id))
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
            Student Account
          </p>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Skills & Interests
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Showcase your abilities and interests to discover relevant
            opportunities.
          </p>
        </div>

        {hasSavedData && !isEditing && (
          <button
            onClick={handleEdit}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Edit Information
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Overview Mode */}
      {hasSavedData && !isEditing ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">Total Skills</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {skills.length}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">Selected Interests</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {selectedInterestIds.length}
              </p>
            </div>
          </div>

          {/* Skills Overview */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-gray-900">My Skills</h2>
              <p className="mt-1 text-sm text-gray-500">
                Your technical and professional abilities.
              </p>
            </div>

            {skills.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {skills.map((skill, index) => (
                  <div
                    key={`${skill.name}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 bg-gray-50 p-4"
                  >
                    <span className="font-medium text-gray-800">
                      {skill.name}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        levelColors[skill.level] || levelColors.BEGINNER
                      }`}
                    >
                      {levelLabels[skill.level] || skill.level}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">
                No skills added yet.
              </p>
            )}
          </section>

          {/* Interests Overview */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-bold text-gray-900">
              My Interests
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Areas you are interested in exploring.
            </p>

            {selectedInterests.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {selectedInterests.map((interest) => (
                  <span
                    key={interest.id}
                    className="rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
                  >
                    {interest.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-5 text-sm text-gray-500">
                No interests selected yet.
              </p>
            )}
          </section>
        </>
      ) : (
        <>
          {/* Skills Form */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                My Skills
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Add skills and select your proficiency level.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-[1fr_220px_auto] md:items-end">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Skill Name *
                </label>

                <input
                  type="text"
                  value={skillName}
                  onChange={(event) => setSkillName(event.target.value)}
                  placeholder="e.g. React, Python, UI Design"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Proficiency Level *
                </label>

                <select
                  value={skillLevel}
                  onChange={(event) => setSkillLevel(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  {SKILL_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {levelLabels[level]}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={addOrUpdateSkill}
                className="rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-700"
              >
                {editingSkillIndex !== null ? "Update Skill" : "Add Skill"}
              </button>
            </div>

            {editingSkillIndex !== null && (
              <button
                type="button"
                onClick={resetSkillForm}
                className="mt-3 text-sm font-medium text-gray-500 hover:text-gray-800"
              >
                Cancel editing
              </button>
            )}

            <div className="mt-6 border-t border-gray-100 pt-5">
              <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Added Skills ({skills.length})
              </h3>

              {skills.length > 0 ? (
                <div className="space-y-2">
                  {skills.map((skill, index) => (
                    <div
                      key={`${skill.name}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-3"
                    >
                      <div>
                        <p className="font-medium text-gray-800">
                          {skill.name}
                        </p>

                        <span
                          className={`mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                            levelColors[skill.level] || levelColors.BEGINNER
                          }`}
                        >
                          {levelLabels[skill.level] || skill.level}
                        </span>
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => editSkill(index)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-800"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => removeSkill(index)}
                          className="text-sm font-medium text-red-600 hover:text-red-800"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg bg-gray-50 px-4 py-5 text-center text-sm text-gray-500">
                  No skills added. Start by adding your first skill.
                </p>
              )}
            </div>
          </section>

          {/* Interests Form */}
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-gray-900">
                My Interests
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Select the areas you are interested in. You can choose
                multiple interests.
              </p>
            </div>

            <input
              type="text"
              value={interestSearch}
              onChange={(event) => setInterestSearch(event.target.value)}
              placeholder="Search interests..."
              className="mb-5 w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 md:max-w-md"
            />

            {filteredInterests.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredInterests.map((interest) => {
                  const selected = selectedInterestIds.includes(
                    Number(interest.id)
                  );

                  return (
                    <button
                      key={interest.id}
                      type="button"
                      onClick={() => toggleInterest(interest.id)}
                      className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                        selected
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 bg-white hover:border-gray-400"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs ${
                          selected
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-gray-300"
                        }`}
                      >
                        {selected ? "✓" : ""}
                      </span>

                      <span className="text-sm font-medium text-gray-800">
                        {interest.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
                {interests.length === 0
                  ? "No interests are currently available."
                  : "No matching interests found."}
              </p>
            )}

            <p className="mt-4 text-sm font-medium text-blue-700">
              {selectedInterestIds.length} interest(s) selected
            </p>
          </section>

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            {hasSavedData && (
              <button
                type="button"
                onClick={() => {
                  fetchData();
                  setIsEditing(false);
                  resetSkillForm();
                }}
                disabled={saving}
                className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-blue-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Skills & Interests"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
