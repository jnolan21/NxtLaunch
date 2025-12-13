import { useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import queries from "@/app/graphql/queries";
import mutation from "@/app/graphql/mutations";
import styles from "../styling.module.css";


function CreateDiscussion( { closeModal } ) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState([]);
  const [company, setCompany] = useState("");

  const { data: userData, loading: userLoading } = useQuery(queries.ME_QUERY);

  const [runCreateDiscussion, { data, loading, error }] = useMutation(
    mutation.CREATE_DISCUSSION,
    {
      refetchQueries: [{ query: queries.GET_ALL_DISCUSSIONS }],
      awaitRefetchQueries: true,
      onCompleted: () => {
        setTitle("");
        setContent("");
        closeModal();
      }
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    await runCreateDiscussion({
      variables: {
        title,
        content,
        authorId: userData?.me?.userId,
        tags,
        company
      },
    });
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
        <label className ={styles.formLabel} htmlFor="company">
          Company:
          <input
            className={styles.formGroupInput}
            type="text"
            id="company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </label>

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

        <label className={styles.formLabel} htmlFor="tags">
          Tags (comma separated):
          <input
            className={styles.formGroupInput}
            type="text"
            id="tags"
            value={tags.join(", ")}
            onChange={(e) => setTags(e.target.value.split(",").map(tag => tag.trim()))}
          />
        </label>
        {error && <p className={styles.error}>Error creating discussion: {error.message}</p>}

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