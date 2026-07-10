// backend/src/routes/contact.routes.js
import { Router }  from 'express';
import { protect } from '../middleware/auth.js';
import { upload }  from '../middleware/upload.js';
import {
  getContacts, getContactById, createContact, updateContact, deleteContact,
  shareContact, unshareContact, getContactShares,
} from '../controllers/contact.controller.js';

export const contactRouter = Router();

contactRouter.use(protect);

contactRouter.get('/',                     getContacts);
contactRouter.get('/:id',                  getContactById);
contactRouter.get('/:id/shares',           getContactShares);
contactRouter.post('/',                    upload.single('profilePhoto'), createContact);
contactRouter.put('/:id',                  upload.single('profilePhoto'), updateContact);
contactRouter.delete('/:id',               deleteContact);
contactRouter.post('/:id/share',           shareContact);
contactRouter.delete('/:id/share/:userId', unshareContact);
