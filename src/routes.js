import express from 'express';

import { showHomePage } from './controller/index.js';
import {
    showOrganizationsPage, showOrganizationDetailsPage,
    showNewOrganizationForm, processNewOrganizationForm,
    organizationValidation, showEditOrganizationForm, processEditOrganizationForm
} from './controller/organizations.js';
import {
    showProjectsPage, showProjectDetailsPage, showNewProjectForm, processNewProjectForm,
    projectValidation, showEditProjectForm, processEditProjectForm, processAddVolunteer,
    processRemoveVolunteer
} from './controller/projects.js';
import {
    showCategoriesPage, showCategoryDetailsPage,
    showAssignCategoriesForm, processAssignCategoriesForm,
    showEditcategoryForm, processEditcategoryForm,
    showNewCategoryform, processNewCategoryform,
    categoryValidation
} from './controller/categories.js';
import { testErrorPage } from './controller/error.js';
import {
    showUserRegistrationForm, processUserRegistrationForm,
    showLoginForm, processLoginForm, processLogout,
    requireLogin, showDashboard,
    requireRole, showUsersPage,
    removeVolunteerFromDashboard
} from './controller/users.js';


const router = express.Router();

router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/projects', showProjectsPage);
router.get('/categories', showCategoriesPage);


router.get('/organization/:id', showOrganizationDetailsPage);
router.get('/project/:id', showProjectDetailsPage);
router.get('/category/:id', showCategoryDetailsPage);

//add and remove volunteer
router.post('/project/:id/volunteer', requireLogin, processAddVolunteer)
router.post('/project/:id/unvolunteer', requireLogin, processRemoveVolunteer)


router.get('/new-organization', requireRole('admin'), showNewOrganizationForm);
// Route to handle new organization form submission
router.post('/new-organization', requireRole('admin'), organizationValidation, processNewOrganizationForm);

// Route to display the edit organization form
router.get('/edit-organization/:id', requireRole('admin'), showEditOrganizationForm);
// Route to handle the edit organization form submission
router.post('/edit-organization/:id', requireRole('admin'), organizationValidation, processEditOrganizationForm);

// Route for new project page
router.get('/new-project', requireRole('admin'), showNewProjectForm);
// Route to handle new project form submission
router.post('/new-project', requireRole('admin'), projectValidation, processNewProjectForm);

// Routes to handle the assign categories to project form
router.get('/assign-categories/:projectId', requireRole('admin'), showAssignCategoriesForm);
router.post('/assign-categories/:projectId', requireRole('admin'), processAssignCategoriesForm);

// Route to display edit project form
router.get('/edit-project/:id', requireRole('admin'), showEditProjectForm)
// Route to handle edit project form submission
router.post('/edit-project/:id', requireRole('admin'), processEditProjectForm)

// Route to display the edit category form
router.get('/edit-category/:id', requireRole('admin'), showEditcategoryForm);
// Route to handle the edit category form submission
router.post('/edit-category/:id', requireRole('admin'), processEditcategoryForm);

//Route to new category page
router.get('/new-category', requireRole('admin'), showNewCategoryform)
//Route to handle new category page
router.post('/new-category', requireRole('admin'), categoryValidation, processNewCategoryform)

// User registration routes
router.get('/register', showUserRegistrationForm);
router.post('/register', processUserRegistrationForm);

// User login routes
router.get('/login', showLoginForm);
router.post('/login', processLoginForm);
router.get('/logout', processLogout);

//users page
router.get('/users', requireRole('admin'), showUsersPage)

//dashboard
router.get('/dashboard', requireLogin, showDashboard)
router.post('/dashboard/unvolunteer/:projectId', requireLogin, removeVolunteerFromDashboard);

// error-handling routes
router.get('/test-error', testErrorPage);

export default router;