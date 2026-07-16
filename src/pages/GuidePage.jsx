import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import { colors, spacing } from "../styles/theme";
import { mockDisposalGuides } from "../mocks/recognitionMock";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

function GuidePage() {
  const [searchParams] = useSearchParams();
  const form = searchParams.get("form");
  const navigate = useNavigate();

  const [guide, setGuide] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    // mock 사용 시 (지금 상태)
    //setGuide(mockDisposalGuides[form] || null);

    //내일 fetch로 바꿀 때는 위 줄 주석 처리하고 아래 주석 해제
    const fetchGuide = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const res = await fetch(`${API_BASE_URL}/api/disposal-guide?form=${form}`);
        const json = await res.json();
        if (json.success) {
          setGuide(json.data);
        } else {
          setErrorMessage(json.error.message);
        }
      } catch (err) {
        setErrorMessage("가이드를 불러오지 못했어요.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchGuide();
  }, [form]);

  if (isLoading) {
    return (
      <div style={{ padding: spacing.lg, maxWidth: 480, margin: "0 auto", textAlign: "center" }}>
        <p style={{ color: colors.textGray }}>가이드를 불러오는 중...</p>
      </div>
    );
  }

  if (!guide || errorMessage) {
    return (
      <div style={{ padding: spacing.lg, maxWidth: 480, margin: "0 auto" }}>
        <Card>
          <p style={{ color: colors.danger, margin: 0 }}>
            {errorMessage || "가이드 정보를 찾을 수 없어요."}
          </p>
          <div style={{ marginTop: spacing.md }}>
            <Button variant="outline" onClick={() => navigate("/")}>다시 인식하기</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ padding: spacing.lg, maxWidth: 480, margin: "0 auto" }}>
      <PageHeader title="폐기 방법 안내" subtitle={`${guide.type} · ${guide.form}`} />

      <Card>
        <h4 style={{ marginTop: 0, color: colors.text }}>폐기 방법</h4>
        <ol style={{ paddingLeft: 20, margin: 0, color: colors.text, textAlign: "left" }}>
          {guide.steps.map((step, i) => (
            <li key={i} style={{ marginBottom: 6 }}>{step}</li>
          ))}
        </ol>
      </Card>

      <Card>
        <h4 style={{ marginTop: 0, color: colors.danger }}>⚠️ 주의사항</h4>
        <ul style={{ paddingLeft: 20, margin: 0, color: colors.text, textAlign: "left" }}>
          {guide.cautions.map((caution, i) => (
            <li key={i} style={{ marginBottom: 6 }}>{caution}</li>
          ))}
        </ul>
      </Card>

      <div style={{ marginTop: spacing.md }}>
        <Button onClick={() => navigate("/map")}>수거함 찾기</Button>
        <Button variant="outline" onClick={() => navigate("/")}>처음으로</Button>
      </div>
    </div>
  );
}

export default GuidePage;