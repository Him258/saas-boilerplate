import { Router } from 'express';
import { getUsers, createUser, updateUser, deleteUser, getRoles } from './users.controller';
import { createDepartment, getDepartments, createTeam, getTeams } from './org.controller';
import { authenticate } from '../../middleware/auth';
import { resolveTenant, requireTenant } from '../../middleware/tenant';
import { authorize } from '../../middleware/rbac';

const router = Router();

// Apply auth and tenant resolution middleware globally to all user routes
router.use(authenticate);
router.use(resolveTenant);
router.use(requireTenant);

// User CRUD Routes
router.get('/', authorize(['users:read']), getUsers);
router.get('/roles', getRoles);
router.post('/', authorize(['users:create']), createUser);
router.put('/:id', authorize(['users:update']), updateUser);
router.delete('/:id', authorize(['users:delete']), deleteUser);

// Department Routes
router.get('/departments', getDepartments);
router.post('/departments', authorize(['users:update']), createDepartment);

// Team Routes
router.get('/teams', getTeams);
router.post('/teams', authorize(['users:update']), createTeam);

export default router;
