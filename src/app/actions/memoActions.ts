'use server'

import { supabase } from '@/lib/supabaseClient'
import { Memo, MemoFormData } from '@/types/memo'

// 모든 메모 가져오기
export async function getMemos(): Promise<Memo[]> {
  try {
    const { data, error } = await supabase
      .from('memos')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching memos:', error)
      throw error
    }

    // DB 형태를 Memo 인터페이스 형태로 변환
    return (data || []).map(memo => ({
      id: memo.id,
      title: memo.title,
      content: memo.content,
      category: memo.category,
      tags: memo.tags || [],
      createdAt: memo.created_at,
      updatedAt: memo.updated_at,
    }))
  } catch (error) {
    console.error('Failed to fetch memos:', error)
    return []
  }
}

// 메모 생성
export async function createMemo(formData: MemoFormData): Promise<Memo> {
  try {
    const { data, error } = await supabase
      .from('memos')
      .insert({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        tags: formData.tags || [],
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating memo:', error)
      throw error
    }

    return {
      id: data.id,
      title: data.title,
      content: data.content,
      category: data.category,
      tags: data.tags || [],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    }
  } catch (error) {
    console.error('Failed to create memo:', error)
    throw error
  }
}

// 메모 업데이트
export async function updateMemo(
  id: string,
  formData: MemoFormData
): Promise<Memo> {
  try {
    const { data, error } = await supabase
      .from('memos')
      .update({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        tags: formData.tags || [],
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating memo:', error)
      throw error
    }

    return {
      id: data.id,
      title: data.title,
      content: data.content,
      category: data.category,
      tags: data.tags || [],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    }
  } catch (error) {
    console.error('Failed to update memo:', error)
    throw error
  }
}

// 메모 삭제
export async function deleteMemo(id: string): Promise<void> {
  try {
    const { error } = await supabase.from('memos').delete().eq('id', id)

    if (error) {
      console.error('Error deleting memo:', error)
      throw error
    }
  } catch (error) {
    console.error('Failed to delete memo:', error)
    throw error
  }
}

// 특정 메모 가져오기
export async function getMemoById(id: string): Promise<Memo | null> {
  try {
    const { data, error } = await supabase
      .from('memos')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        return null
      }
      console.error('Error fetching memo:', error)
      throw error
    }

    return {
      id: data.id,
      title: data.title,
      content: data.content,
      category: data.category,
      tags: data.tags || [],
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    }
  } catch (error) {
    console.error('Failed to fetch memo:', error)
    return null
  }
}

