namespace api.Models
{
    /*
     * The kind of question. Stored as a number in the database.
     * Existing questions get 0, so they stay multiple choice. Same as Subapp 1.
     */
    public enum QuestionType
    {
        MultipleChoice = 0,
        Memory = 1
    }
}