export const ALLOWED_UPLOAD_FOLDERS = [
	'logos',
	'vehicles',
	'drivers',
	'destinations',
	'tours',
	'about',
	'general',
] as const;

export type UploadFolder = (typeof ALLOWED_UPLOAD_FOLDERS)[number];
