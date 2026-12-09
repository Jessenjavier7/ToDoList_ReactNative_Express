export default interface Todo {
  id: number;
  user_id: number;
  title: string;
  description: string;
  is_completed: boolean;
  created_at: Date;
  updated_at: Date;
}
