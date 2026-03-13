import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Plus, Folder, Layout, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Container, Navbar, Nav, Button, Row, Col, Card, Modal, Form } from 'react-bootstrap';

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const { logout, user } = useAuth();

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data.data);
    } catch (error) {
      console.error('Error fetching projects', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', newProject);
      setShowModal(false);
      setNewProject({ name: '', description: '' });
      fetchProjects();
    } catch (error) {
      console.error('Error creating project', error);
    }
  };

  return (
    <div className="bg-light min-vh-100">
      <Navbar bg="white" expand="lg" className="border-bottom shadow-sm py-3">
        <Container>
          <Navbar.Brand as={Link} to="/dashboard" className="d-flex align-items-center fw-bold text-primary">
            <Layout className="me-2" />
            PM Tool
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
            <Nav className="align-items-center">
              <span className="me-3 text-muted small fw-medium">Welcome, {user?.name}</span>
              <Button variant="outline-danger" size="sm" onClick={logout} className="d-flex align-items-center">
                <LogOut size={16} className="me-1" />
                Logout
              </Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container className="py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="fw-bold m-0">Your Projects</h2>
          <Button variant="primary" onClick={() => setShowModal(true)} className="d-flex align-items-center shadow-sm">
            <Plus size={18} className="me-1" />
            New Project
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <Row g={4}>
            {projects.map((project) => (
              <Col key={project._id} md={6} lg={4} className="mb-4">
                <Card as={Link} to={`/project/${project._id}`} className="h-100 shadow-sm border-0 text-decoration-none text-dark hover-shadow transition-all">
                  <Card.Body className="p-4">
                    <div className="d-flex align-items-center mb-3">
                      <Folder className="text-primary me-2" size={24} />
                      <Card.Title className="m-0 fw-bold">{project.name}</Card.Title>
                    </div>
                    <Card.Text className="text-muted small mb-4 text-truncate-2">
                      {project.description}
                    </Card.Text>
                    <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                      <span className="text-muted small">Owner: <span className="fw-bold">{project.owner.name}</span></span>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
            {projects.length === 0 && (
              <Col xs={12} className="text-center py-5">
                <p className="text-muted">No projects found. Create one to get started!</p>
              </Col>
            )}
          </Row>
        )}
      </Container>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fw-bold">Create New Project</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateProject}>
          <Modal.Body className="pt-4">
            <Form.Group className="mb-3" controlId="projectName">
              <Form.Label className="small fw-bold">Project Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter project name"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="projectDesc">
              <Form.Label className="small fw-bold">Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter project description"
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="light" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" className="px-4">Create Project</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Dashboard;
