import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import useFetch from "../../hooks/useFetch";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

const emptyForm = { name: "", description: "", techStack: "", githubUrl: "", liveUrl: "" };

const toForm = (project) => ({
  name: project.name || "",
  description: project.description || "",
  techStack: (project.techStack || []).join(", "),
  githubUrl: project.githubUrl || "",
  liveUrl: project.liveUrl || "",
});

export default function ProjectsPage() {
  const { data, setData, loading, error } = useFetch("/projects");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const formRef = useRef(null);

  const projects = data || [];
  const editing = editingId !== null;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEdit = (project) => {
    setFormError("");
    setNotice("");
    setEditingId(project._id);
    setForm(toForm(project));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setNotice("");
    setSaving(true);
    try {
      const techStack = form.techStack
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const payload = { ...form, techStack };

      if (editing) {
        const res = await api.put(`/projects/${editingId}`, payload);
        setData(projects.map((p) => (p._id === editingId ? res.data : p)));
        setNotice("Project updated.");
      } else {
        const res = await api.post("/projects", payload);
        setData([res.data, ...projects]);
        setNotice("Project added.");
      }
      resetForm();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          (editing ? "We couldn't save your changes. Try again." : "We couldn't add that project. Try again.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project? This can't be undone.")) return;
    try {
      await api.delete(`/projects/${id}`);
      setData(projects.filter((p) => p._id !== id));
      if (editingId === id) resetForm();
    } catch {
      setFormError("We couldn't delete that project. Try again.");
    }
  };

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle="Projects add evidence for the technologies you list. Use the same names as in your resume, like React or Node.js."
      />

      {notice && (
        <Alert tone="success" className="mb-6">
          {notice}{" "}
          <Link to="/dashboard/skills" className="font-semibold underline">
            Recalculate your skills
          </Link>{" "}
          to include the change in your scores.
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <form ref={formRef} onSubmit={handleSubmit} className="scroll-mt-6 lg:col-span-2 lg:self-start">
          <Card>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-semibold text-ink">{editing ? "Edit project" : "Add a project"}</h2>
              {editing && (
                <Button variant="secondary" size="sm" onClick={resetForm}>
                  Cancel
                </Button>
              )}
            </div>
            <div className="space-y-4">
              <Alert tone="error">{formError}</Alert>
              <Input label="Name" name="name" value={form.name} onChange={handleChange} required />
              <Input
                label="What it does"
                name="description"
                placeholder="A short one-line summary"
                value={form.description}
                onChange={handleChange}
              />
              <Input
                label="Tech stack"
                name="techStack"
                placeholder="React, Node.js, MongoDB"
                value={form.techStack}
                onChange={handleChange}
              />
              <Input
                label="GitHub link"
                name="githubUrl"
                placeholder="https://github.com/..."
                value={form.githubUrl}
                onChange={handleChange}
              />
              <Input
                label="Live link"
                name="liveUrl"
                placeholder="https://..."
                value={form.liveUrl}
                onChange={handleChange}
              />
              <Button
                type="submit"
                loading={saving}
                loadingText={editing ? "Saving..." : "Adding..."}
                className="w-full"
              >
                {editing ? "Save changes" : "Add project"}
              </Button>
            </div>
          </Card>
        </form>

        <div className="space-y-4 lg:col-span-3">
          {loading ? (
            <Spinner />
          ) : error ? (
            <Alert tone="error">{error}</Alert>
          ) : projects.length === 0 ? (
            <EmptyState icon="📁" title="No projects yet">
              Add your first project with the form. It will count towards every technology you list.
            </EmptyState>
          ) : (
            projects.map((project) => (
              <Card
                key={project._id}
                padding="p-5"
                className={editingId === project._id ? "ring-2 ring-primary-200" : ""}
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-semibold text-ink">{project.name}</h3>
                  <div className="flex shrink-0 gap-2">
                    <Button variant="secondary" size="sm" onClick={() => startEdit(project)}>
                      Edit
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(project._id)}>
                      Delete
                    </Button>
                  </div>
                </div>
                {project.description && <p className="mt-1 text-sm text-muted">{project.description}</p>}
                {project.techStack?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <Badge key={tech} tone="primary">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                )}
                {(project.githubUrl || project.liveUrl) && (
                  <div className="mt-3 flex gap-4 text-sm font-medium">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary-600 hover:underline"
                      >
                        GitHub
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary-600 hover:underline"
                      >
                        Live site
                      </a>
                    )}
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      </div>
    </>
  );
}
