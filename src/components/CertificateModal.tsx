import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { getThemeColors } from '../theme/tokens';
import { DigitalCertificate } from '../types/quizbangla';

interface CertificateModalProps {
  visible: boolean;
  certificate: DigitalCertificate | null;
  studentName: string;
  institution: string;
  onClose: () => void;
}

export function CertificateModal({
  visible,
  certificate,
  studentName,
  institution,
  onClose,
}: CertificateModalProps) {
  const language = useAppStore((s) => s.language);
  const themeMode = useAppStore((s) => s.themeMode);
  const colors = getThemeColors(themeMode);

  if (!certificate) return null;

  const title = language === 'bn' ? certificate.titleBn : certificate.title;
  const compTitle =
    language === 'bn'
      ? certificate.competitionTitleBn
      : certificate.competitionTitle;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderStrong,
            },
          ]}
        >
          <View style={styles.topRow}>
            <Text style={[styles.brandMark, { color: colors.primary }]}>
              QuizBangla · Official Credential
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityLabel="Close certificate"
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={22} color={colors.textPrimary} />
            </Pressable>
          </View>

          <View
            style={[
              styles.frame,
              {
                borderColor: colors.gold,
                backgroundColor: colors.background,
              },
            ]}
          >
            <View
              style={[
                styles.crestWrap,
                { backgroundColor: colors.goldSoft },
              ]}
            >
              <Ionicons name="ribbon" size={32} color={colors.gold} />
            </View>

            <Text style={[styles.certHeading, { color: colors.textPrimary }]}>
              {title}
            </Text>
            <Text style={[styles.presentedTo, { color: colors.textMuted }]}>
              {language === 'bn' ? 'প্রদান করা হলো' : 'Presented to'}
            </Text>
            <Text style={[styles.studentName, { color: colors.primary }]}>
              {studentName}
            </Text>
            <Text style={[styles.institution, { color: colors.textSecondary }]}>
              {institution}
            </Text>

            <View
              style={[styles.divider, { backgroundColor: colors.border }]}
            />

            <Text style={[styles.compLabel, { color: colors.textSecondary }]}>
              {compTitle}
            </Text>

            <View style={styles.metricsRow}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricCaption, { color: colors.textMuted }]}>
                  {language === 'bn' ? 'অবস্থান' : 'Standing'}
                </Text>
                <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
                  {certificate.rankText}
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricCaption, { color: colors.textMuted }]}>
                  {language === 'bn' ? 'স্কোর' : 'Score'}
                </Text>
                <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
                  {certificate.scoreText}
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={[styles.metricCaption, { color: colors.textMuted }]}>
                  {language === 'bn' ? 'তারিখ' : 'Issued'}
                </Text>
                <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
                  {certificate.issuedDate}
                </Text>
              </View>
            </View>

            <Text style={[styles.verifyCode, { color: colors.textMuted }]}>
              Verification ID: {certificate.verificationCode}
            </Text>
          </View>

          <Pressable
            onPress={onClose}
            style={[styles.doneBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.doneText, { color: colors.primaryText }]}>
              {language === 'bn' ? 'বন্ধ করুন' : 'Done'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandMark: {
    fontSize: 13,
    fontWeight: '700',
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  frame: {
    borderRadius: 14,
    borderWidth: 2,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  crestWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  certHeading: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  presentedTo: {
    fontSize: 12,
    marginTop: 4,
  },
  studentName: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  institution: {
    fontSize: 13,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    width: '80%',
    marginVertical: 10,
  },
  compLabel: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
    gap: 8,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  metricCaption: {
    fontSize: 11,
  },
  metricValue: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  verifyCode: {
    fontSize: 11,
    marginTop: 12,
    fontVariant: ['tabular-nums'],
  },
  doneBtn: {
    minHeight: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  doneText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
