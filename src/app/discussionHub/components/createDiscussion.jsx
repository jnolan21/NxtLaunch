import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutation from "@/app/graphql/mutations";
import styles from "../styling.module.css";

function CreateDiscussion({ closeModal }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [company, setCompany] = useState("");
  const [titleError, setTitleError] = useState("");
  const [contentError, setContentError] = useState("");
  const [tagsError, setTagsError] = useState("");
  const [companyError, setCompanyError] = useState("");

  const { data: userData, loading: userLoading } = useQuery(queries.ME_QUERY);

  const [runCreateDiscussion, { data, loading, error }] = useMutation(
    mutation.CREATE_DISCUSSION,
    {
      refetchQueries: [
        { query: queries.GET_ALL_DISCUSSIONS },
      {
        query: queries.GET_ALL_DISCUSSIONS_BY_USER_ID,
         variables: { userId: userData?.me?.userId },
      }],
     
      awaitRefetchQueries: true,
      onCompleted: () => {
        setTitle("");
        setContent("");
        closeModal();
      },
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (title.trim().length < 5 || title.trim().length > 100) {
      setTitleError("Title must be between 5 and 100 characters long");
      return;
    }
    if (content.trim().length < 1 || content.trim().length > 10000) {
      setContentError("Content must be between 1 and 10,000 characters long");
      return;
    }
    let tagArray = tags
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);
    if (tagArray.length > 5) {
      setTagsError("You can specify up to 5 tags only");
      return;
    }
    if (tags.length > 0) {
      for (let tag of tagArray) {
        if (tag.length > 30) {
          setTagsError("Each tag must be less than 30 characters long");
          return;
        }
      }
    }
    if (company.trim().length > 100) {
      setCompanyError("Company name must be less than 100 characters long");
      return;
    }

    await runCreateDiscussion({
      variables: {
        title,
        content,
        authorId: userData?.me?.userId,
        tags: tagArray,
        company,
      },
    });

    setTitleError("");
    setContentError("");
    setTagsError("");
    setCompanyError("");

  };

  return (
    <div>
      <h2 className={styles.title}>Create a Discussion</h2>

      <form className={styles.formGroup} onSubmit={handleSubmit}>
        <label className={styles.formLabel} htmlFor="title">
          Title:
          <input
            className={styles.formGroupInput}
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required={true}
          />
        </label>
        {titleError && <p className={styles.error}>{titleError}</p>}
        <label className={styles.formLabel} htmlFor="company">
          Company:
          <input
            className={styles.formGroupInput}
            type="text"
            id="company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </label>
        {companyError && <p className={styles.error}>{companyError}</p>}
        <label className={styles.formLabel} htmlFor="content">
          Content:
          <textarea
            className={styles.formGroupInput}
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required={true}
          />
        </label>
        {contentError && <p className={styles.error}>{contentError}</p>}
        <label className={styles.formLabel} htmlFor="tags">
          Tags (comma separated):
          <input
            className={styles.formGroupInput}
            type="text"
            id="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </label>
        {tagsError && <p className={styles.error}>{tagsError}</p>}
        {error && (
          <p className={styles.error}>
            Error creating discussion: {error.message}
          </p>
        )}

        <button
          type="submit"
          className={styles.buttonPrimary}
          disabled={loading}
        >
          Create Discussion
        </button>
      </form>
    </div>
  );
}

export default CreateDiscussion;
