namespace api.Models
{
    /*
     * What kind of set this is. Stored as a number in the database.
     * Existing quizzes get 0, so they stay normal quizzes. Same as Subapp 1.
     */
    public enum QuizType
    {
        Quiz = 0,
        Memory = 1
    }
}