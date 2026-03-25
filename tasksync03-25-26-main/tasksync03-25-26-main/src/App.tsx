import { useState, useEffect, useRef } from 'react';
import { Task, DashboardStats } from '@/types';
import { useTaskStore } from '@/store/taskStore';
import { calculateCompletionRate } from '@/utils/taskUtils';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import LoginPage from '@/components/LoginPage';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import TaskForm from '@/components/TaskForm';
import DashboardStatistics from '@/components/DashboardStatistics';
import TaskTimeline from '@/components/TaskTimeline';
import CalendarPage from '@/components/CalendarPage';
import TasksPage from '@/components/TasksPage';
import SettingsPage from '@/components/SettingsPage';
import AnalyticsPage from '@/components/AnalyticsPage';
import './App.css';

type FilterType = 'all' | 'todo' | 'in-progress' | 'completed' | 'blocked';

const serializeTasks = (tasks: Task[]) =>
  tasks.map((task) => ({
    ...task,
    dueDate: (task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate)).toISOString(),
    createdAt: (task.createdAt instanceof Date ? task.createdAt : new Date(task.createdAt)).toISOString(),
    updatedAt: (task.updatedAt instanceof Date ? task.updatedAt : new Date(task.updatedAt)).toISOString(),
  }));

const deserializeTasks = (tasks: unknown): Task[] => {
  if (!Array.isArray(tasks)) {
    return [];
  }

  return tasks.map((task: any) => ({
    ...task,
    dueDate: new Date(task.dueDate),
    createdAt: new Date(task.createdAt),
    updatedAt: new Date(task.updatedAt),
  }));
};

const attachCreatorMetadata = (
  tasks: Task[],
  user: User,
  fallbackName: string
): Task[] =>
  tasks.map((task) => ({
    ...task,
    createdByUid: task.createdByUid || user.uid,
    createdByName: task.createdByName || user.displayName || fallbackName || '',
    createdByEmail: task.createdByEmail || user.email || '',
  }));

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [firestoreUsername, setFirestoreUsername] = useState<string>('');
  const [authLoading, setAuthLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [filter, setFilter] = useState<FilterType>('all');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    overdueTasks: 0,
    completionRate: 0,
  });

  const { tasks, addTask, updateTask, deleteTask, clearTasks, setTasks } =
    useTaskStore();

  // Prevents saving empty state before remote tasks finish loading.
  const tasksReadyRef = useRef(false);

  // Listen to Firebase auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        tasksReadyRef.current = false;
        setActiveTab('dashboard');
        clearTasks();
      }
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const [userDoc, userTasksDoc] = await Promise.all([
            getDoc(doc(db, 'users', firebaseUser.uid)),
            getDoc(doc(db, 'usersTasks', firebaseUser.uid)),
          ]);

          if (userDoc.exists()) {
            const userData = userDoc.data();
            setFirestoreUsername(userData.username || '');
          }

          if (userTasksDoc.exists()) {
            const tasksData = userTasksDoc.data();
            setTasks(deserializeTasks(tasksData.tasks));
          } else {
            setTasks([]);
          }

          tasksReadyRef.current = true;
        } catch (e) {
          console.warn('Failed to load user profile/tasks from Firestore:', e);
          tasksReadyRef.current = true;
        }
      } else {
        setFirestoreUsername('');
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, [clearTasks, setTasks]);

  // Save tasks to Firestore when they change.
  useEffect(() => {
    if (!user || !tasksReadyRef.current) return;

    const saveTasks = async () => {
      try {
        const tasksWithCreator = attachCreatorMetadata(tasks, user, firestoreUsername);

        await setDoc(
          doc(db, 'usersTasks', user.uid),
          {
            ownerUid: user.uid,
            ownerName: user.displayName || firestoreUsername || '',
            ownerEmail: user.email || '',
            tasks: serializeTasks(tasksWithCreator),
          },
          { merge: true }
        );
      } catch (e) {
        console.warn('Failed to save tasks to Firestore:', e);
      }
    };

    void saveTasks();
  }, [tasks, user, firestoreUsername]);

  const handleSignOut = async () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      await signOut(auth);
    }
  };

  // Update dashboard statistics
  useEffect(() => {
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
    const overdue = tasks.filter((t) => {
      const now = new Date();
      return new Date(t.dueDate) < now && t.status !== 'completed';
    }).length;

    setDashboardStats({
      totalTasks: tasks.length,
      completedTasks: completed,
      inProgressTasks: inProgress,
      overdueTasks: overdue,
      completionRate: calculateCompletionRate(tasks),
    });
  }, [tasks]);

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleCreateTask = () => {
    setEditingTask(undefined);
    setShowForm(true);
  };

  const handleFormSubmit = (taskData: Partial<Task>) => {
    if (editingTask) {
      updateTask(editingTask.id, taskData);
    } else {
      const newTask: Task = {
        id: Math.random().toString(36).substr(2, 9),
        title: taskData.title || '',
        description: taskData.description || '',
        createdByUid: user?.uid,
        createdByName: user?.displayName || firestoreUsername || '',
        createdByEmail: user?.email || '',
        dueDate: taskData.dueDate || new Date(),
        priority: taskData.priority || 'medium',
        status: taskData.status || 'todo',
        category: taskData.category || '',
        tags: taskData.tags || [],
        estimatedTime: taskData.estimatedTime || 30,
        actualTime: 0,
        subtasks: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      addTask(newTask);
    }
    setShowForm(false);
  };

  const handleDeleteTask = (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTask(id);
    }
  };

  const handleStatusChange = (id: string, status: Task['status']) => {
    updateTask(id, { status });
  };

  const handleScheduleClick = () => {
    // Show AI Schedule view
    alert('AI Schedule feature coming soon!');
  };

  const handleAllTasksClick = () => {
    setActiveTab('tasks');
    setFilter('all');
  };

  const pendingTasks = tasks.filter((t) => t.status === 'todo').length;

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  const handleViewAllSchedule = () => {
    setActiveTab('tasks');
    setFilter('all');
  };

  const handleStatsFilterNavigation = (selectedFilter: FilterType) => {
    setFilter(selectedFilter);
    setActiveTab('tasks');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-gray-500 text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLogin={() => {}} />;
  }

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
      <Sidebar activeTab={activeTab} onTabChange={handleTabChange} onSignOut={handleSignOut} />
      
      <div className="flex flex-col lg:ml-64 pt-16 lg:pt-0 h-full overflow-hidden">
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          {activeTab !== 'calendar' && activeTab !== 'tasks' && activeTab !== 'settings' && activeTab !== 'analytics' && (
            <div className={activeTab === 'dashboard' ? 'tasks-page-enter' : undefined}>
              <Header onScheduleClick={handleScheduleClick} onAllTasksClick={handleAllTasksClick} userName={user?.displayName || firestoreUsername || undefined} />
            </div>
          )}
          <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          {activeTab === 'calendar' ? (
            <div className="tasks-page-enter">
              <CalendarPage tasks={tasks} />
            </div>
          ) : activeTab === 'tasks' ? (
            <TasksPage
              tasks={tasks}
              filter={filter}
              onFilterChange={setFilter}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              onStatusChange={handleStatusChange}
              onNewTask={handleCreateTask}
            />
          ) : activeTab === 'settings' ? (
            <SettingsPage />
          ) : activeTab === 'analytics' ? (
            <div className="tasks-page-enter">
              <AnalyticsPage tasks={tasks} />
            </div>
          ) : (
            <div className="tasks-page-enter space-y-8">
              {/* Statistics */}
              <DashboardStatistics 
                stats={dashboardStats} 
                pendingTasks={pendingTasks}
                onFilterChange={handleStatsFilterNavigation}
              />

              {/* Schedule Snapshot */}
              <div className="tasks-page-section">
                <TaskTimeline tasks={tasks} onViewAllClick={handleViewAllSchedule} />
              </div>
            </div>
          )}
          </div>
        </main>
      </div>

      {/* Task Form Modal */}
      {showForm && (
        <TaskForm
          onSubmit={handleFormSubmit}
          onClose={() => setShowForm(false)}
          initialTask={editingTask}
        />
      )}
    </div>
  );
}

export default App;
