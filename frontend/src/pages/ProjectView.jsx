import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { Plus, Layout, ArrowLeft, Search } from 'lucide-react';
import { Container, Navbar, Button, Row, Col, Card, Modal, Form, Badge, Dropdown, Alert } from 'react-bootstrap';

const ProjectView = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showBoardModal, setShowBoardModal] = useState(false);
  const [showTaskDetailsModal, setShowTaskDetailsModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedBoardId, setSelectedBoardId] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'Medium', assignedUser: '', dueDate: '' });
  const [newBoardName, setNewBoardName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [newComment, setNewComment] = useState('');

  const fetchProject = async () => {
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data.data);
    } catch (error) {
      console.error('Error fetching project', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/boards/${selectedBoardId}/tasks`, newTask);
      setShowTaskModal(false);
      setNewTask({ title: '', description: '', priority: 'Medium', assignedUser: '', dueDate: '' });
      fetchProject();
    } catch (error) {
      console.error('Error creating task', error);
    }
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${id}/boards`, { name: newBoardName });
      setShowBoardModal(false);
      setNewBoardName('');
      fetchProject();
    } catch (error) {
      console.error('Error creating board', error);
    }
  };

  const handleInviteUser = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${id}/invite`, { email: inviteEmail });
      setShowInviteModal(false);
      setInviteEmail('');
      fetchProject();
    } catch (error) {
      console.error('Error inviting user', error);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/tasks/${selectedTask._id}/comments`, { text: newComment });
      setNewComment('');
      const { data } = await api.get(`/tasks/${selectedTask._id}`);
      setSelectedTask(data.data);
      fetchProject();
    } catch (error) {
      console.error('Error adding comment', error);
    }
  };

  const handleTaskClick = async (task) => {
    try {
      const { data } = await api.get(`/tasks/${task._id}`);
      setSelectedTask(data.data);
      setShowTaskDetailsModal(true);
    } catch (error) {
      console.error('Error fetching task details', error);
    }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchProject();
    } catch (error) {
      console.error('Error updating task status', error);
    }
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );

  if (!project) return (
    <Container className="py-5 text-center">
      <Alert variant="danger">Project not found</Alert>
      <Link to="/dashboard" className="btn btn-primary mt-3">Back to Dashboard</Link>
    </Container>
  );

  const filteredTasks = (tasks) => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          task.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = !statusFilter || task.status === statusFilter;
      const matchesPriority = !priorityFilter || task.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Todo': return <Badge bg="secondary">Todo</Badge>;
      case 'In Progress': return <Badge bg="primary">In Progress</Badge>;
      case 'Done': return <Badge bg="success">Done</Badge>;
      default: return <Badge bg="secondary">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'High': return <Badge bg="danger" pill>High</Badge>;
      case 'Medium': return <Badge bg="warning" text="dark" pill>Medium</Badge>;
      case 'Low': return <Badge bg="info" text="dark" pill>Low</Badge>;
      default: return <Badge bg="light" text="dark" pill>{priority}</Badge>;
    }
  };

  const projectMembers = project ? [project.owner, ...project.members] : [];

  return (
    <div className="bg-light min-vh-100 d-flex flex-column">
      <Navbar bg="white" className="border-bottom sticky-top py-2">
        <Container fluid className="px-4">
          <div className="flex-grow-1 d-flex align-items-center">
            <Button as={Link} to="/dashboard" variant="link" className="p-2 text-muted me-3">
              <ArrowLeft size={20} />
            </Button>
            <h5 className="mb-0 fw-bold">{project.name}</h5>
            
            <div className="ms-auto d-flex align-items-center">
              <Button 
                variant="outline-primary" 
                size="sm" 
                className="me-3 rounded-pill"
                onClick={() => setShowInviteModal(true)}
              >
                Invite
              </Button>
              <div className="position-relative me-3">
                <Search size={16} className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" />
                <Form.Control
                  type="text"
                  placeholder="Search tasks..."
                  size="sm"
                  className="ps-5 rounded-pill"
                  style={{ width: '250px' }}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Form.Select 
                size="sm" 
                className="rounded-pill" 
                style={{ width: '150px' }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </Form.Select>
              <Form.Select 
                size="sm" 
                className="rounded-pill ms-2" 
                style={{ width: '130px' }}
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </Form.Select>
            </div>
          </div>
        </Container>
      </Navbar>

      <main className="flex-grow-1 p-4 overflow-auto">
        <div className="d-flex h-100" style={{ gap: '1.5rem', minWidth: 'max-content' }}>
          {project.boards?.map(board => (
            <div key={board._id} className="kanban-column shadow-sm">
              <div className="p-3 d-flex justify-content-between align-items-center border-bottom bg-white rounded-top">
                <h6 className="mb-0 fw-bold text-uppercase small text-muted tracking-wider">{board.name}</h6>
                <Button 
                  variant="link" 
                  size="sm" 
                  className="p-0 text-primary text-decoration-none"
                  onClick={() => { setSelectedBoardId(board._id); setShowTaskModal(true); }}
                >
                  <Plus size={18} />
                </Button>
              </div>

              <div className="kanban-tasks p-2">
                {filteredTasks(board.tasks || []).map(task => (
                  <Card 
                    key={task._id} 
                    className="mb-2 border-0 shadow-sm task-card"
                    onClick={() => handleTaskClick(task)}
                  >
                    <Card.Body className="p-3">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h6 className="mb-0 fw-bold small">{task.title}</h6>
                        {getStatusBadge(task.status)}
                      </div>
                      <Card.Text className="small text-muted mb-3 line-clamp-2">
                        {task.description}
                      </Card.Text>
                      {task.assignedUser && (
                        <div className="mb-3 small">
                          <span className="text-muted">Assigned to: </span>
                          <span className="fw-bold">{task.assignedUser.name}</span>
                        </div>
                      )}
                      <div className="d-flex justify-content-between align-items-center">
                        {getPriorityBadge(task.priority)}
                        <Dropdown align="end">
                          <Dropdown.Toggle variant="light" size="sm" className="px-1 py-0 no-caret border-0">
                            <small className="fw-bold text-primary" style={{ fontSize: '10px' }}>MOVE</small>
                          </Dropdown.Toggle>
                          <Dropdown.Menu className="shadow-sm border-0 small">
                            {['Todo', 'In Progress', 'Done'].filter(s => s !== task.status).map(s => (
                              <Dropdown.Item key={s} onClick={() => updateTaskStatus(task._id, s)}>
                                To {s}
                              </Dropdown.Item>
                            ))}
                          </Dropdown.Menu>
                        </Dropdown>
                      </div>
                    </Card.Body>
                  </Card>
                ))}
              </div>
            </div>
          ))}
          
          <div 
            className="kanban-column bg-transparent border-2 border-dashed d-flex align-items-center justify-content-center text-muted cursor-pointer hover-bg-light transition-all"
            onClick={() => setShowBoardModal(true)}
          >
            <div className="text-center">
              <Plus size={32} className="mb-2" />
              <div className="fw-bold small">Add Board</div>
            </div>
          </div>
        </div>
      </main>

      <Modal show={showBoardModal} onHide={() => setShowBoardModal(false)} centered>
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="fw-bold">Create New Board</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateBoard}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Board Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter board name"
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="light" onClick={() => setShowBoardModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" className="px-4">Create Board</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={showInviteModal} onHide={() => setShowInviteModal(false)} centered>
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="fw-bold">Invite User</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleInviteUser}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">User Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter user email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="light" onClick={() => setShowInviteModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" className="px-4">Invite</Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={showTaskDetailsModal} onHide={() => setShowTaskDetailsModal(false)} size="lg" centered>
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="fw-bold">{selectedTask?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-4">
            <h6 className="fw-bold small text-muted text-uppercase mb-2">Description</h6>
            <p className="bg-light p-3 rounded">{selectedTask?.description || 'No description provided'}</p>
          </div>
          <div className="row mb-4">
            <div className="col-md-6">
              <h6 className="fw-bold small text-muted text-uppercase mb-2">Status</h6>
              {selectedTask && getStatusBadge(selectedTask.status)}
            </div>
            <div className="col-md-6">
              <h6 className="fw-bold small text-muted text-uppercase mb-2">Priority</h6>
              {selectedTask && getPriorityBadge(selectedTask.priority)}
            </div>
          </div>
          <div className="mb-4">
            <h6 className="fw-bold small text-muted text-uppercase mb-2">Assigned To</h6>
            <p>{selectedTask?.assignedUser?.name || 'Unassigned'}</p>
          </div>
          
          <hr />
          
          <div className="mb-4">
            <h6 className="fw-bold small text-muted text-uppercase mb-3">Comments</h6>
            <div className="max-h-64 overflow-y-auto mb-3">
              {selectedTask?.comments?.map((comment, index) => (
                <div key={index} className="bg-light p-2 rounded mb-2 border-start border-primary border-4">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-bold small">{comment.user?.name}</span>
                    <span className="text-muted" style={{ fontSize: '10px' }}>
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mb-0 small">{comment.text}</p>
                </div>
              ))}
              {(!selectedTask?.comments || selectedTask.comments.length === 0) && (
                <p className="text-muted small italic">No comments yet</p>
              )}
            </div>
            <Form onSubmit={handleAddComment}>
              <Form.Group className="mb-2">
                <Form.Control
                  as="textarea"
                  rows={2}
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  required
                />
              </Form.Group>
              <Button variant="primary" size="sm" type="submit" className="float-end">
                Post Comment
              </Button>
            </Form>
          </div>
        </Modal.Body>
      </Modal>

      <Modal show={showTaskModal} onHide={() => setShowTaskModal(false)} centered>
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="fw-bold">Create New Task</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateTask}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Task Title</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter task title"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter task description"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Assign User</Form.Label>
              <Form.Select
                value={newTask.assignedUser}
                onChange={(e) => setNewTask({ ...newTask, assignedUser: e.target.value })}
              >
                <option value="">Select User</option>
                {projectMembers.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.name} ({member.email})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Due Date</Form.Label>
              <Form.Control
                type="date"
                value={newTask.dueDate}
                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Priority</Form.Label>
              <Form.Select
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0">
            <Button variant="light" onClick={() => setShowTaskModal(false)}>Cancel</Button>
            <Button variant="primary" type="submit" className="px-4">Create Task</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default ProjectView;
